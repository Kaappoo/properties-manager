import { and, eq, gt, gte, or, sql } from 'drizzle-orm';
import { db } from '@/db';
import { loginAttempts } from '@/db/schema';

/**
 * Brute-force protection for the credentials sign-in.
 *
 * Failed attempts are counted in the database (so every server instance sees
 * the same numbers) in a fixed 15-minute window:
 * - per account (tenant + email): 5 failures lock that account's sign-in;
 * - per IP: 20 failures lock every sign-in from that IP.
 * A successful sign-in resets the account counter. Times use the database clock.
 */
export const LOGIN_WINDOW_MINUTES = 15;
export const MAX_FAILURES_PER_ACCOUNT = 5;
export const MAX_FAILURES_PER_IP = 20;

export function loginKeys(tenantId: string | null, email: string, ip: string | null) {
  return {
    account: `account:${tenantId ?? '-'}:${email.trim().toLowerCase()}`,
    ip: ip ? `ip:${ip}` : null,
  };
}

type Keys = ReturnType<typeof loginKeys>;

export async function isLoginBlocked(keys: Keys): Promise<boolean> {
  const limits = [
    and(eq(loginAttempts.key, keys.account), gte(loginAttempts.count, MAX_FAILURES_PER_ACCOUNT)),
    keys.ip ? and(eq(loginAttempts.key, keys.ip), gte(loginAttempts.count, MAX_FAILURES_PER_IP)) : undefined,
  ].filter(Boolean);

  const rows = await db
    .select({ key: loginAttempts.key })
    .from(loginAttempts)
    .where(and(gt(loginAttempts.resetAt, sql`now()`), or(...limits)))
    .limit(1);
  return rows.length > 0;
}

export async function recordLoginFailure(keys: Keys): Promise<void> {
  const expired = sql`${loginAttempts.resetAt} <= now()`;
  for (const key of [keys.account, keys.ip]) {
    if (!key) continue;
    await db
      .insert(loginAttempts)
      .values({ key, count: 1, resetAt: sql`now() + make_interval(mins => ${LOGIN_WINDOW_MINUTES})` })
      .onConflictDoUpdate({
        target: loginAttempts.key,
        set: {
          count: sql`CASE WHEN ${expired} THEN 1 ELSE ${loginAttempts.count} + 1 END`,
          resetAt: sql`CASE WHEN ${expired} THEN excluded.reset_at ELSE ${loginAttempts.resetAt} END`,
        },
      });
  }
}

export async function clearLoginFailures(keys: Keys): Promise<void> {
  await db.delete(loginAttempts).where(eq(loginAttempts.key, keys.account));
}

/** First address of X-Forwarded-For (set by the hosting proxy), else X-Real-IP. */
export function clientIp(headers: Headers): string | null {
  return headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip')?.trim() || null;
}
