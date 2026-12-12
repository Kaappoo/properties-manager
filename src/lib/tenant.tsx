'use client';

import { createContext, useContext, type ReactNode } from 'react';

// --- Types ---

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  customDomain: string | null;
  logoUrl: string | null;
  logoShort: string | null;
  primaryColor: string | null;
}

// --- Server-side utilities ---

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
 * Read tenant data from request headers (set by middleware).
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

// --- Client-side context ---

const TenantContext = createContext<Tenant | null>(null);

export function TenantProvider({
  tenant,
  children,
}: {
  tenant: Tenant | null;
  children: ReactNode;
}) {
  return (
    <TenantContext.Provider value={tenant}>
      {children}
    </TenantContext.Provider>
  );
}

/**
 * Hook to access the current tenant in client components.
 * Returns null if no tenant is resolved (e.g., on a system-level route).
 */
export function useTenant(): Tenant | null {
  return useContext(TenantContext);
}
