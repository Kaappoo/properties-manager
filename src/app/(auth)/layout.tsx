import type { Metadata } from 'next';
import { Suspense } from 'react';
import { headers } from 'next/headers';
import Provider from '@/lib/trpc/Provider';
import TenantStyle from '@/components/tenant/TenantStyle';
import { getTenantFromHeaders } from '@/lib/tenant';

export async function generateMetadata(): Promise<Metadata> {
  const tenant = getTenantFromHeaders(await headers());
  return {
    title: tenant ? `Acesso | ${tenant.name}` : 'Acesso | Dashboard Interno',
    robots: { index: false, follow: false },
  };
}

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const tenant = getTenantFromHeaders(await headers());
  // Suspense: the login page reads search params (?from=, ?registered=).
  return (
    <Provider tenant={tenant}>
      <TenantStyle tenant={tenant} />
      <Suspense>{children}</Suspense>
    </Provider>
  );
}
