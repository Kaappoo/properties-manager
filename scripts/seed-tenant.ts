/**
 * Seed Tenant Script
 * 
 * Creates a default tenant and backfills tenant_id on all existing rows.
 * Run this after applying the migration that adds the tenants table and tenant_id columns.
 * 
 * Usage: npx tsx scripts/seed-tenant.ts
 */

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as dotenv from 'dotenv';

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set in .env');
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql);

const SEED_TENANT = {
  id: crypto.randomUUID(),
  name: 'Pacheco & Andrade',
  slug: 'pachecoandrade',
  logoShort: 'P&A',
  primaryColor: 'oklch(0.86 0.14 81.05)', // Same as the current default gold
};

async function main() {
  console.log('🌱 Seeding default tenant...\n');

  // 1. Check if tenants table already has rows
  const existing = await sql`SELECT COUNT(*) as count FROM tenants`;
  if (Number(existing[0].count) > 0) {
    console.log('⚠️  Tenants table already has data. Skipping tenant creation.');
    console.log('   If you want to re-seed, truncate the tenants table first.\n');
    
    const tenantRows = await sql`SELECT id, name, slug FROM tenants LIMIT 5`;
    console.log('Existing tenants:');
    tenantRows.forEach((t: Record<string, unknown>) => console.log(`  - ${t.name} (${t.slug}) [${t.id}]`));
    
    // Still try to backfill null tenant_ids
    const tenantId = tenantRows[0].id as string;
    await backfill(tenantId);
    return;
  }

  // 2. Insert the seed tenant
  await sql`
    INSERT INTO tenants (id, name, slug, logo_short, primary_color, created_at)
    VALUES (${SEED_TENANT.id}, ${SEED_TENANT.name}, ${SEED_TENANT.slug}, ${SEED_TENANT.logoShort}, ${SEED_TENANT.primaryColor}, NOW())
  `;
  console.log(`✅ Created tenant: "${SEED_TENANT.name}" (slug: ${SEED_TENANT.slug})`);
  console.log(`   ID: ${SEED_TENANT.id}\n`);

  // 3. Backfill existing data
  await backfill(SEED_TENANT.id);
}

async function backfill(tenantId: string) {
  console.log(`📦 Backfilling tenant_id = ${tenantId} on existing data...\n`);

  // Backfill users
  const userResult = await sql`
    UPDATE "user" SET tenant_id = ${tenantId} WHERE tenant_id IS NULL
  `;
  console.log(`  ✅ Users updated: ${userResult.length ?? 'done'}`);

  // Backfill properties
  const propResult = await sql`
    UPDATE properties SET tenant_id = ${tenantId} WHERE tenant_id IS NULL
  `;
  console.log(`  ✅ Properties updated: ${propResult.length ?? 'done'}`);

  // Backfill companies
  const compResult = await sql`
    UPDATE companies SET tenant_id = ${tenantId} WHERE tenant_id IS NULL
  `;
  console.log(`  ✅ Companies updated: ${compResult.length ?? 'done'}`);

  console.log('\n🎉 Seed complete!\n');
  console.log('Next steps:');
  console.log(`  1. Add ROOT_DOMAIN to your .env (e.g., ROOT_DOMAIN="lumina.com.br")`);
  console.log(`  2. Access via http://${SEED_TENANT.slug}.localhost:3000`);
  console.log(`  3. Create additional tenants by inserting into the tenants table`);
}

main().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
