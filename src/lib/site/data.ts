import { unstable_cache, revalidateTag } from 'next/cache';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { db } from '@/db';
import { companies, properties, siteSettings, tenants } from '@/db/schema';
import { DEFAULT_SITE_SETTINGS, parseSiteSettings, type SiteSettings } from './settings';
import { slugify } from './format';
import type { PropertyCondition } from './constants';
import { withoutContacts } from './partner';
import { isPartnerView } from './url';

// Cache tags are per tenant, so saving in one tenant's back-office never
// refreshes (or leaks into) another tenant's site.
const tagSettings = (tenantId: string) => `site-settings:${tenantId}`;
const tagProperties = (tenantId: string) => `site-properties:${tenantId}`;

/**
 * The tenant of the current request, set by the proxy from the host name.
 * The public site only exists for a tenant: without one it is a 404.
 */
export async function requireSiteTenantId(): Promise<string> {
  const tenantId = (await headers()).get('x-tenant-id');
  if (!tenantId) notFound();
  return tenantId;
}

/** Call after any back-office change so the tenant's public site shows it right away. */
export function revalidateSite(tenantId: string, what: 'settings' | 'properties' | 'all' = 'all') {
  if (what !== 'properties') revalidateTag(tagSettings(tenantId), { expire: 0 });
  if (what !== 'settings') revalidateTag(tagProperties(tenantId), { expire: 0 });
}

/** Defaults for a tenant that has not configured its site yet: its own name, not another company's. */
async function defaultsFor(tenantId: string): Promise<SiteSettings> {
  const [tenant] = await db.select({ name: tenants.name, logoShort: tenants.logoShort, logoUrl: tenants.logoUrl }).from(tenants).where(eq(tenants.id, tenantId));
  if (!tenant) return DEFAULT_SITE_SETTINGS;
  return {
    ...DEFAULT_SITE_SETTINGS,
    company: {
      ...DEFAULT_SITE_SETTINGS.company,
      name: tenant.name,
      shortName: tenant.logoShort ?? tenant.name.charAt(0),
      logoUrl: tenant.logoUrl ?? DEFAULT_SITE_SETTINGS.company.logoUrl },
  };
}

/** Raw read (no cache), used by the back-office editor. */
export async function readSiteSettings(tenantId: string): Promise<SiteSettings> {
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.tenantId, tenantId));
  return row ? parseSiteSettings(row.data) : defaultsFor(tenantId);
}

const getCachedSiteSettings = (tenantId: string) =>
  unstable_cache(() => readSiteSettings(tenantId), ['site-settings', tenantId], {
    tags: [tagSettings(tenantId)],
    revalidate: 3600,
  })();

/** Settings for the current tenant's site, without contacts in the partner view. Never takes the site down: falls back to defaults (uncached) on error. */
export async function getSiteSettings(): Promise<SiteSettings> {
  const tenantId = await requireSiteTenantId();
  try {
    const settings = await getCachedSiteSettings(tenantId);
    return (await isPartnerView()) ? withoutContacts(settings) : settings;
  } catch (err) {
    console.error('Failed to load site settings, using defaults', err);
    return DEFAULT_SITE_SETTINGS;
  }
}

export type PublicProperty = {
  id: string;
  title: string;
  description: string;
  type: 'Venda' | 'Aluguel';
  kind: string;
  condition: PropertyCondition;
  price: number;
  bedrooms: number;
  bathrooms: number;
  parkingSpots: number;
  area: number;
  floor: number | null;
  condoFee: number | null;
  address: string;
  city: string | null;
  neighborhood: string | null;
  image: string;
  images: string[];
  highlights: string[];
  featured: boolean;
  showOnSite: boolean;
  isSold: boolean;
  isActive: boolean;
  builderName: string | null;
  createdAt: string; // ISO (cache-safe)
};

const publicColumns = {
  id: properties.id,
  title: properties.title,
  description: properties.description,
  type: properties.type,
  kind: properties.kind,
  condition: properties.condition,
  price: properties.price,
  bedrooms: properties.bedrooms,
  bathrooms: properties.bathrooms,
  parkingSpots: properties.parkingSpots,
  area: properties.area,
  floor: properties.floor,
  condoFee: properties.condoFee,
  address: properties.address,
  city: properties.city,
  neighborhood: properties.neighborhood,
  image: properties.image,
  images: properties.images,
  highlights: properties.highlights,
  featured: properties.featured,
  showOnSite: properties.showOnSite,
  soldAt: properties.soldAt,
  deactivatedAt: properties.deactivatedAt,
  createdAt: properties.createdAt,
  builderName: companies.name,
};

const baseQuery = () =>
  db.select(publicColumns).from(properties).leftJoin(companies, eq(properties.companyId, companies.id));

type Row = Awaited<ReturnType<typeof baseQuery>>[number];

function toPublic(row: Row): PublicProperty {
  const { soldAt, deactivatedAt, createdAt, ...rest } = row;
  return {
    ...rest,
    images: rest.images ?? [],
    highlights: rest.highlights ?? [],
    isSold: !!soldAt,
    isActive: !soldAt && !deactivatedAt,
    createdAt: new Date(createdAt).toISOString(),
  };
}

/**
 * Every property that may appear on the website: marked "show on site" and not
 * deactivated. Sold ones are included so they can be shown as "Vendido" when
 * the company enables it. The catalogue of a small agency fits in memory, so
 * filtering happens in JS on a single cached query.
 */
export async function getSiteProperties(): Promise<PublicProperty[]> {
  const tenantId = await requireSiteTenantId();
  return unstable_cache(
    async (): Promise<PublicProperty[]> => {
      const rows = await baseQuery()
        .where(and(eq(properties.tenantId, tenantId), eq(properties.showOnSite, true), isNull(properties.deactivatedAt)))
        .orderBy(desc(properties.createdAt));
      return rows.map(toPublic);
    },
    ['site-properties', tenantId],
    { tags: [tagProperties(tenantId)], revalidate: 3600 }
  )();
}

/** Any property by id (shared links must keep working even if hidden from the site). */
export async function getPropertyForSite(id: string): Promise<PublicProperty | null> {
  const tenantId = await requireSiteTenantId();
  return unstable_cache(
    async (): Promise<PublicProperty | null> => {
      const [row] = await baseQuery().where(and(eq(properties.id, id), eq(properties.tenantId, tenantId)));
      return row ? toPublic(row) : null;
    },
    ['site-property', tenantId, id],
    { tags: [tagProperties(tenantId)], revalidate: 3600 }
  )();
}

export type PropertyFilters = {
  tipo?: string; // Venda | Aluguel
  categoria?: string; // kind
  cidade?: string; // slug
  bairro?: string; // slug
  quartos?: string; // min bedrooms
  precoMin?: string;
  precoMax?: string;
  q?: string;
  ordem?: string; // recentes | menor-preco | maior-preco
};

export function filterProperties(
  list: PublicProperty[],
  f: PropertyFilters,
  opts: { includeSold: boolean }
) {
  const q = f.q?.trim().toLowerCase();
  const minBeds = Number(f.quartos) || 0;
  const min = Number(f.precoMin) || 0;
  const max = Number(f.precoMax) || Infinity;
  const out = list.filter((p) => {
    if (!p.isActive && !(opts.includeSold && p.isSold)) return false;
    if (f.tipo && p.type !== f.tipo) return false;
    if (f.categoria && slugify(p.kind) !== slugify(f.categoria)) return false;
    if (f.cidade && slugify(p.city ?? '') !== f.cidade) return false;
    if (f.bairro && slugify(p.neighborhood ?? '') !== f.bairro) return false;
    if (minBeds && p.bedrooms < minBeds) return false;
    if (p.price < min || p.price > max) return false;
    if (q) {
      const hay = `${p.title} ${p.address} ${p.neighborhood ?? ''} ${p.city ?? ''} ${p.kind}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (f.ordem === 'menor-preco') out.sort((a, b) => a.price - b.price);
  else if (f.ordem === 'maior-preco') out.sort((a, b) => b.price - a.price);
  // Sold ones always go last
  return out.sort((a, b) => Number(a.isSold) - Number(b.isSold));
}

export type Location = { city: string; citySlug: string; neighborhood: string | null; neighborhoodSlug: string | null; count: number };

/** Cities and neighbourhoods that currently have available properties. */
export function listLocations(list: PublicProperty[]) {
  const cities = new Map<string, { name: string; count: number; neighborhoods: Map<string, { name: string; count: number }> }>();
  for (const p of list) {
    if (!p.isActive || !p.city) continue;
    const cSlug = slugify(p.city);
    const city = cities.get(cSlug) ?? { name: p.city, count: 0, neighborhoods: new Map() };
    city.count++;
    if (p.neighborhood) {
      const nSlug = slugify(p.neighborhood);
      const n = city.neighborhoods.get(nSlug) ?? { name: p.neighborhood, count: 0 };
      n.count++;
      city.neighborhoods.set(nSlug, n);
    }
    cities.set(cSlug, city);
  }
  return [...cities.entries()]
    .map(([slug, c]) => ({
      slug,
      name: c.name,
      count: c.count,
      neighborhoods: [...c.neighborhoods.entries()]
        .map(([nSlug, n]) => ({ slug: nSlug, name: n.name, count: n.count }))
        .sort((a, b) => b.count - a.count),
    }))
    .sort((a, b) => b.count - a.count);
}
