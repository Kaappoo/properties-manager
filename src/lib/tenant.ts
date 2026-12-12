// Server-safe tenant utilities. Client-side context lives in ./tenant-context.

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  customDomain: string | null;
  logoUrl: string | null;
  logoShort: string | null;
  primaryColor: string | null;
}

/**
 * Extract the tenant slug from a hostname.
 * Supports subdomains (e.g., `pachecoandrade.lumina.com.br`) and custom domains.
 */
export function extractTenantSlug(hostname: string, rootDomain: string): string | null {
  // Remove port if present
  const hostWithoutPort = hostname.split(':')[0];
  const rootWithoutPort = rootDomain.split(':')[0];

  // Check if it's a subdomain of the root domain
  if (hostWithoutPort.endsWith(`.${rootWithoutPort}`)) {
    const subdomain = hostWithoutPort.replace(`.${rootWithoutPort}`, '');
    // Ignore www or empty subdomains
    if (subdomain && subdomain !== 'www') {
      return subdomain;
    }
  }

  return null;
}

/**
 * Read tenant data from request headers (set by the proxy).
 * For use in Server Components, API routes, and tRPC context.
 */
export function getTenantFromHeaders(headers: Headers): Tenant | null {
  const tenantData = headers.get('x-tenant-data');
  if (!tenantData) return null;

  try {
    return JSON.parse(tenantData) as Tenant;
  } catch {
    return null;
  }
}
