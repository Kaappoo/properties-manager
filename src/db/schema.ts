import { pgTable, text, integer, doublePrecision, timestamp, pgEnum, primaryKey, boolean, jsonb } from 'drizzle-orm/pg-core';
import { createSelectSchema, createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';
import type { AdapterAccountType } from 'next-auth/adapters';
import { LEAD_STATUSES, PROPERTY_CONDITIONS, PROPERTY_KINDS } from '@/lib/site/constants';

export const propertyTypeEnum = pgEnum('property_type', ['Venda', 'Aluguel']);
export const propertyStatusEnum = pgEnum('property_status', ['Ativo', 'Inativo']);
export const propertyConditionEnum = pgEnum('property_condition', PROPERTY_CONDITIONS);
export const propertyKindEnum = pgEnum('property_kind', PROPERTY_KINDS);
export const leadStatusEnum = pgEnum('lead_status', LEAD_STATUSES);

// --- Tenant Table (White-Label SaaS) ---

export const tenants = pgTable('tenants', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  customDomain: text('custom_domain').unique(),
  logoUrl: text('logo_url'),
  logoShort: text('logo_short'),
  primaryColor: text('primary_color'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// --- Auth Tables (NextAuth Standard) ---

export const users = pgTable('user', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name'),
  email: text('email').notNull(),
  emailVerified: timestamp('email_verified', { mode: 'date' }),
  password: text('password'), // For credentials auth
  image: text('image'),
  isAdminn: boolean('is_adminn').default(false),
  tenantId: text('tenant_id').notNull().references(() => tenants.id),
});

// Failed sign-in counters (fixed window), keyed by account and by IP.
export const loginAttempts = pgTable('login_attempts', {
  key: text('key').primaryKey(),
  count: integer('count').notNull().default(0),
  resetAt: timestamp('reset_at', { mode: 'date' }).notNull(),
});

export const accounts = pgTable(
  'account',
  {
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').$type<AdapterAccountType>().notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('providerAccountId').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (account) => ({
    compoundKey: primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  })
);

export const sessions = pgTable('session', {
  sessionToken: text('sessionToken').primaryKey(),
  userId: text('userId')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

export const verificationTokens = pgTable(
  'verificationToken',
  {
    identifier: text('identifier').notNull(),
    token: text('token').notNull(),
    expires: timestamp('expires', { mode: 'date' }).notNull(),
  },
  (vt) => ({
    compoundKey: primaryKey({ columns: [vt.identifier, vt.token] }),
  })
);

// --- App Tables ---

export const companies = pgTable('companies', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  logo: text('logo'),
  website: text('website'),
  description: text('description'),
  tenantId: text('tenant_id').notNull().references(() => tenants.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const properties = pgTable('properties', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  description: text('description').notNull(),
  type: propertyTypeEnum('type').notNull(),
  price: doublePrecision('price').notNull(),
  bedrooms: integer('bedrooms').notNull(),
  bathrooms: integer('bathrooms').notNull(),
  parkingSpots: integer('parking_spots').notNull(),
  area: doublePrecision('area').notNull(),
  address: text('address').notNull(),
  image: text('image').notNull(),
  status: propertyStatusEnum('status').notNull().default('Ativo'),
  condition: propertyConditionEnum('condition').notNull().default('Novo'),
  highlights: text('highlights').array().notNull().default([]),
  floor: integer('floor'),
  condoFee: doublePrecision('condo_fee'),

  tenantId: text('tenant_id').notNull().references(() => tenants.id),

  // Public website fields
  kind: propertyKindEnum('kind').notNull().default('Apartamento'),
  images: text('images').array().notNull().default([]), // extra gallery photos (cover stays in `image`)
  city: text('city'),
  neighborhood: text('neighborhood'),
  featured: boolean('featured').notNull().default(false),
  showOnSite: boolean('show_on_site').notNull().default(true),

  companyId: text('company_id').references(() => companies.id),
  addedBy: text('added_by').references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  soldAt: timestamp('sold_at', { mode: 'date' }),
  deactivatedAt: timestamp('deactivated_at', { mode: 'date' }),
});

/**
 * Website configuration (company info, theme, home sections, contacts, SEO, tracking).
 * Stored as a single JSON document per site so new options don't need migrations.
 * One row per tenant.
 */
export const siteSettings = pgTable('site_settings', {
  tenantId: text('tenant_id').primaryKey().references(() => tenants.id),
  data: jsonb('data').notNull(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

/** Contact requests sent through the public website form. */
export const leads = pgTable('leads', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  tenantId: text('tenant_id').notNull().references(() => tenants.id),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  email: text('email'),
  message: text('message'),
  propertyId: text('property_id').references(() => properties.id, { onDelete: 'set null' }),
  source: text('source'), // page the lead came from
  status: leadStatusEnum('status').notNull().default('Novo'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Zod schemas for validation
export const selectPropertySchema = createSelectSchema(properties);
// `null` clears the date (reactivating a property); z.coerce alone would turn null into 1970.
export const insertPropertySchema = createInsertSchema(properties, {
  soldAt: z.union([z.null(), z.coerce.date()]).optional(),
  deactivatedAt: z.union([z.null(), z.coerce.date()]).optional(),
});
export const selectUserSchema = createSelectSchema(users);
export const insertUserSchema = createInsertSchema(users);
export const selectCompanySchema = createSelectSchema(companies);
export const insertCompanySchema = createInsertSchema(companies);
export const selectTenantSchema = createSelectSchema(tenants);
export const insertTenantSchema = createInsertSchema(tenants);
