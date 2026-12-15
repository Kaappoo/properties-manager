import NextAuth from 'next-auth';
import { DrizzleAdapter } from '@auth/drizzle-adapter';
import { db } from '@/db';
import Credentials from 'next-auth/providers/credentials';
import { CredentialsSignin } from 'next-auth';
import { clearLoginFailures, clientIp, isLoginBlocked, loginKeys, recordLoginFailure } from '@/lib/login-rate-limit';
import bcrypt from 'bcryptjs';
import { users } from '@/db/schema';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { type DefaultSession } from 'next-auth';
import { headers } from 'next/headers';
import { createHash } from 'crypto';

/** Signals the login page that sign-in is temporarily locked. */
class TooManyAttempts extends CredentialsSignin {
  code = 'rate_limited';
}

// bcrypt hash of a random string, used only to spend the same time when the user does not exist.
const DUMMY_HASH = '$2b$10$yN/EGQp9lEE.LAgfzwjUP.X0YBIo91FFsk7whGeNNaUKD8JSA7TBG';

/** Short fingerprint of the stored password hash: changing the password ends existing sessions. */
function passwordVersion(hash: string | null | undefined) {
  return createHash('sha256').update(hash ?? '').digest('hex').slice(0, 16);
}

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      isAdminn?: boolean | null;
      tenantId?: string;
    } & DefaultSession['user'];
  }

  interface User {
    isAdminn?: boolean | null;
    tenantId?: string;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db),
  session: { strategy: 'jwt' },
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsedCredentials = z
          .object({ email: z.string().email(), password: z.string().min(6) })
          .safeParse(credentials);

        if (parsedCredentials.success) {
          const { email, password } = parsedCredentials.data;

          // Read tenant from middleware-injected headers
          const headersList = await headers();
          const tenantId = headersList.get('x-tenant-id');

          const keys = loginKeys(tenantId, email, clientIp(headersList));
          if (await isLoginBlocked(keys)) {
            throw new TooManyAttempts();
          }

          // Build query — scope to tenant if available
          const conditions = [eq(users.email, email)];
          if (tenantId) {
            conditions.push(eq(users.tenantId, tenantId));
          }

          const [user] = await db
            .select()
            .from(users)
            .where(and(...conditions));

          // Compare against a dummy hash when the user does not exist, so the
          // response time does not reveal which emails have an account.
          const passwordsMatch = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);

          if (user?.password && passwordsMatch) {
            await clearLoginFailures(keys);
            return user;
          }

          await recordLoginFailure(keys);
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
        session.user.isAdminn = token.isAdminn as boolean | undefined;
        session.user.tenantId = token.tenantId as string | undefined;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.isAdminn = user.isAdminn;
        token.tenantId = user.tenantId;
        token.pwv = passwordVersion((user as { password?: string | null }).password);
        return token;
      }

      // Re-read the user on every request so that a deleted user, a removed admin
      // role or a password change takes effect immediately, not when the token expires.
      if (!token.sub) return null;
      const [current] = await db
        .select({ isAdminn: users.isAdminn, tenantId: users.tenantId, password: users.password })
        .from(users)
        .where(eq(users.id, token.sub));
      if (!current || token.pwv !== passwordVersion(current.password)) return null;

      token.isAdminn = current.isAdminn;
      token.tenantId = current.tenantId;
      return token;
    },
  },
  pages: {
    signIn: '/login',
  },
});

