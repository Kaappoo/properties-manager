import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Sidebar from '@/components/Sidebar/Sidebar';
import Provider from '@/lib/trpc/Provider';
import { auth } from '@/auth';
import { getTenantFromHeaders } from '@/lib/tenant';
import { getBrand } from '@/lib/site/brand';

export async function generateMetadata(): Promise<Metadata> {
  const tenant = getTenantFromHeaders(await headers());
  return {
    title: tenant ? `${tenant.name} | Dashboard` : 'Lumina | Dashboard Interno',
    description: tenant ? `Sistema de gestão de imóveis — ${tenant.name}` : 'Sistema de gestão de imóveis premium.',
    robots: { index: false, follow: false },
  };
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [session, brand] = await Promise.all([auth(), getBrand()]);

  return (
    <Provider tenant={brand.tenant}>
      {/* The agency's own theme (Configurar Site > Aparência): colours, light/dark, heading font, corners */}
      <style dangerouslySetInnerHTML={{ __html: brand.css }} />
      <div className="brand-admin flex flex-col md:flex-row h-screen overflow-hidden" data-mode={brand.mode} data-font={brand.settings.theme.font}>
        <Sidebar user={session?.user} />
        <main className="flex-1 overflow-y-auto bg-background relative">{children}</main>
      </div>
    </Provider>
  );
}
