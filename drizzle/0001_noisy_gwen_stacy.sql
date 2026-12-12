CREATE TABLE "tenants" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"custom_domain" text,
	"logo_url" text,
	"logo_short" text,
	"primary_color" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tenants_slug_unique" UNIQUE("slug"),
	CONSTRAINT "tenants_custom_domain_unique" UNIQUE("custom_domain")
);
--> statement-breakpoint
ALTER TABLE "user" DROP CONSTRAINT "user_email_unique";--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "tenant_id" text;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "tenant_id" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "tenant_id" text;--> statement-breakpoint
-- Backfill: existing rows belong to the default tenant (only created when there is data to own)
INSERT INTO "tenants" ("id", "name", "slug", "logo_short", "primary_color")
SELECT gen_random_uuid()::text, 'Pacheco & Andrade', 'pachecoandrade', 'P&A', 'oklch(0.86 0.14 81.05)'
WHERE EXISTS (SELECT 1 FROM "user") OR EXISTS (SELECT 1 FROM "companies") OR EXISTS (SELECT 1 FROM "properties");--> statement-breakpoint
UPDATE "companies" SET "tenant_id" = (SELECT "id" FROM "tenants" WHERE "slug" = 'pachecoandrade') WHERE "tenant_id" IS NULL;--> statement-breakpoint
UPDATE "properties" SET "tenant_id" = (SELECT "id" FROM "tenants" WHERE "slug" = 'pachecoandrade') WHERE "tenant_id" IS NULL;--> statement-breakpoint
UPDATE "user" SET "tenant_id" = (SELECT "id" FROM "tenants" WHERE "slug" = 'pachecoandrade') WHERE "tenant_id" IS NULL;--> statement-breakpoint
ALTER TABLE "companies" ALTER COLUMN "tenant_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "properties" ALTER COLUMN "tenant_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "tenant_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "companies" ADD CONSTRAINT "companies_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;