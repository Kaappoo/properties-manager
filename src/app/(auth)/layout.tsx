import type { Metadata } from 'next';
import { Suspense } from 'react';
import { headers } from 'next/headers';
import Provider from '@/lib/trpc/Provider';
import { getTenantFromHeaders } from '@/lib/tenant';
import { getBrand } from '@/lib/site/brand';

export async function generateMetadata(): Promise<Metadata> {
  const tenant = getTenantFromHeaders(await headers());
  return {
    title: tenant ? `Acesso | ${tenant.name}` : 'Acesso | Dashboard Interno',
    robots: { index: false, follow: false },
  };
}

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const brand = await getBrand();
  // Suspense: the login page reads search params (?from=, ?registered=).
  return (
    <Provider tenant={brand.tenant}>
      <style dangerouslySetInnerHTML={{ __html: brand.css }} />
      <div className="brand-admin min-h-screen bg-background text-foreground" data-mode={brand.mode} data-font={brand.settings.theme.font}>
        <Suspense>{children}</Suspense>
      </div>
    </Provider>
  );
}
