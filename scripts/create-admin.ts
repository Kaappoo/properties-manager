/**
 * Create the first admin of a tenant (or any extra admin).
 *
 * Public sign-up is disabled: only admins can create users from /admin/users.
 * Use this script right after creating a new tenant so it has an admin.
 *
 * Usage:
 *   npm run admin:create -- --tenant <slug> --email <email> [--name "<name>"]
 *
 * A random password is generated and printed once. Ask the person to change it
 * after the first login (an admin can set a new one in /admin/users).
 */

import { neon, neonConfig } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';
import { randomBytes, randomUUID } from 'crypto';
import * as dotenv from 'dotenv';

dotenv.config();

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is not set in .env');
    process.exit(1);
  }

  const slug = arg('tenant');
  const email = arg('email')?.trim().toLowerCase();
  const name = arg('name') || email?.split('@')[0];

  if (!slug || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('Usage: npm run admin:create -- --tenant <slug> --email <email> [--name "<name>"]');
    process.exit(1);
  }

  // Same optional local endpoint as src/db/index.ts (local development/testing).
  if (process.env.NEON_FETCH_ENDPOINT) {
    neonConfig.fetchEndpoint = process.env.NEON_FETCH_ENDPOINT;
  }
  const sql = neon(process.env.DATABASE_URL);

  const [tenant] = await sql`SELECT id, name FROM tenants WHERE slug = ${slug} LIMIT 1`;
  if (!tenant) {
    console.error(`❌ Tenant "${slug}" not found.`);
    process.exit(1);
  }

  const [existing] = await sql`
    SELECT id FROM "user" WHERE email = ${email} AND tenant_id = ${tenant.id} LIMIT 1
  `;
  if (existing) {
    console.error(`❌ ${email} already exists in "${slug}". Promote it in /admin/users or in the database.`);
    process.exit(1);
  }

  const password = randomBytes(12).toString('base64url');
  const hash = await bcrypt.hash(password, 10);

  await sql`
    INSERT INTO "user" (id, name, email, password, is_adminn, tenant_id)
    VALUES (${randomUUID()}, ${name}, ${email}, ${hash}, true, ${tenant.id})
  `;

  console.log(`✅ Admin created for "${tenant.name}" (${slug})`);
  console.log(`   Email:    ${email}`);
  console.log(`   Password: ${password}`);
  console.log('   Share it privately and change it after the first login.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
