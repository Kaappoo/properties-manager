import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import { tenants } from '@/db/schema';
import { eq, or } from 'drizzle-orm';
import { extractTenantSlug, type Tenant } from '@/lib/tenant';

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

export async function proxy(request: NextRequest) {
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const { nextUrl } = request;

  const isApiAuthRoute = nextUrl.pathname.startsWith('/api/auth');
  const isAuthRoute = nextUrl.pathname === '/login';
  const isPublicRoute = nextUrl.pathname === '/imovel' || nextUrl.pathname.startsWith('/imovel/') || nextUrl.pathname === '/catalogo';
  const isTrpcRoute = nextUrl.pathname.startsWith('/api/trpc');

  // Allow all API auth routes
  if (isApiAuthRoute) {
    return NextResponse.next();
  }

  // --- Tenant Resolution ---
  const hostname = request.headers.get('host') || 'localhost:3000';
  const tenant = await resolveTenant(hostname);

  // If we can't resolve a tenant and this isn't the bare root domain, block
  const hostWithoutPort = hostname.split(':')[0];
  const rootWithoutPort = ROOT_DOMAIN.split(':')[0];
  const isRootDomain = hostWithoutPort === rootWithoutPort || hostWithoutPort === `www.${rootWithoutPort}` || hostWithoutPort === 'localhost';

  if (!tenant && !isRootDomain) {
    return new NextResponse('Tenant not found', { status: 404 });
  }

  // Create response headers with tenant data
  const requestHeaders = new Headers(request.headers);
  if (tenant) {
    requestHeaders.set('x-tenant-id', tenant.id);
    requestHeaders.set('x-tenant-data', JSON.stringify(tenant));
  }

  // Redirect logged-in users away from auth pages (like /login) to home
  if (isAuthRoute) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  // Allow all users to access public pages (like /imovel/*)
  if (isPublicRoute) {
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  // Allow tRPC routes through (they handle their own auth)
  if (isTrpcRoute) {
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  // Redirect unauthenticated users to login
  if (!isLoggedIn) {
    const loginUrl = new URL('/login', request.url);
    // Preserve the original destination
    if (nextUrl.pathname !== '/') {
      loginUrl.searchParams.set('from', nextUrl.pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  // Protect all routes except static assets, images, and favicon
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};

