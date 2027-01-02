import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import { tenants } from '@/db/schema';
import { eq, or } from 'drizzle-orm';
import { extractTenantSlug, type Tenant } from '@/lib/tenant';
import { isPartnerRequest, PARTNER_CATALOG_PATH, PARTNER_HEADER, PARTNER_HIDDEN_PATHS } from '@/lib/site/partner';

const ROOT_DOMAIN = process.env.ROOT_DOMAIN || 'localhost:3000';

// Simple in-memory tenant cache (cleared on cold start / redeployment)
const tenantCache = new Map<string, { tenant: Tenant; expiresAt: number }>();
const CACHE_TTL_MS = 60_000; // 1 minute

async function resolveTenant(hostname: string): Promise<Tenant | null> {
  const hostWithoutPort = hostname.split(':')[0];
  const rootWithoutPort = ROOT_DOMAIN.split(':')[0];

  // If the hostname IS the root domain (no subdomain), skip tenant resolution
  if (hostWithoutPort === rootWithoutPort || hostWithoutPort === `www.${rootWithoutPort}`) {
    return null;
  }

  const cacheKey = hostWithoutPort;
  const cached = tenantCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.tenant;
  }

  // Try subdomain first
  const slug = extractTenantSlug(hostname, ROOT_DOMAIN);

  let tenant: Tenant | null = null;

  if (slug) {
    const [row] = await db.select().from(tenants).where(eq(tenants.slug, slug)).limit(1);
    if (row) tenant = row;
  }

  // If not found via subdomain, try custom domain
  if (!tenant) {
    const [row] = await db.select().from(tenants).where(eq(tenants.customDomain, hostWithoutPort)).limit(1);
    if (row) tenant = row;
  }

  if (tenant) {
    tenantCache.set(cacheKey, { tenant, expiresAt: Date.now() + CACHE_TTL_MS });
  }

  return tenant;
}

/**
 * The public website is open to everyone. Only the back-office (/admin) needs a
 * logged-in user; /login sends logged-in users straight to the back-office.
 */
/**
 * Every request is resolved to a tenant (subdomain or custom domain) and the
 * tenant is passed down in headers. The public website is open to everyone;
 * only the back-office (/admin) needs a logged-in user, and /login sends
 * logged-in users straight to the back-office.
 */
export async function proxy(request: NextRequest) {
  const { nextUrl } = request;

  // --- Tenant Resolution ---
  const hostname = request.headers.get('host') || 'localhost:3000';
  const tenant = await resolveTenant(hostname);

  const hostWithoutPort = hostname.split(':')[0];
  const rootWithoutPort = ROOT_DOMAIN.split(':')[0];
  const isRootDomain =
    hostWithoutPort === rootWithoutPort || hostWithoutPort === `www.${rootWithoutPort}` || hostWithoutPort === 'localhost';

  if (!tenant && !isRootDomain) {
    return new NextResponse('Tenant not found', { status: 404 });
  }

  const requestHeaders = new Headers(request.headers);
  // Never trust tenant headers sent by the client.
  requestHeaders.delete('x-tenant-id');
  requestHeaders.delete('x-tenant-data');
  requestHeaders.delete(PARTNER_HEADER);
  if (tenant) {
    requestHeaders.set('x-tenant-id', tenant.id);
    requestHeaders.set('x-tenant-data', JSON.stringify(tenant));
  }
  const next = () => NextResponse.next({ request: { headers: requestHeaders } });

  const isAdminRoute = nextUrl.pathname === '/admin' || nextUrl.pathname.startsWith('/admin/');
  const isAuthRoute = nextUrl.pathname === '/login';

  if (!isAdminRoute && !isAuthRoute) {
    if (isPartnerRequest(nextUrl.searchParams)) {
      if (PARTNER_HIDDEN_PATHS.includes(nextUrl.pathname)) {
        return NextResponse.redirect(new URL(PARTNER_CATALOG_PATH, request.url));
      }
      requestHeaders.set(PARTNER_HEADER, '1');
    }
    return next();
  }

  const session = await auth();
  const isLoggedIn = !!session?.user;

  if (isAuthRoute) {
    return isLoggedIn ? NextResponse.redirect(new URL('/admin', request.url)) : next();
  }

  if (!isLoggedIn) {
    const loginUrl = new URL('/login', request.url);
    if (nextUrl.pathname !== '/admin') {
      loginUrl.searchParams.set('from', nextUrl.pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  return next();
}

export const config = {
  // Everything except static assets: pages, tRPC and auth all need the tenant.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
