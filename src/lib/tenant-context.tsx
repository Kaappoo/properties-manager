'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { Tenant } from './tenant';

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
