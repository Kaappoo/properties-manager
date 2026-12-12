import { headers } from 'next/headers';

/**
 * Absolute URL on the current tenant's site (canonical links, sitemap, JSON-LD,
 * share links). Built from the request host, since every tenant has its own
 * domain; the proxy has already checked that the host belongs to a tenant.
 */
export async function siteUrl(path = ''): Promise<string> {
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host');
  if (!host) return `http://localhost:3000${path}`;
  const local = host.startsWith('localhost') || host.split(':')[0].endsWith('.localhost');
  const proto = h.get('x-forwarded-proto')?.split(',')[0] || (local ? 'http' : 'https');
  return `${proto}://${host}${path}`;
}
