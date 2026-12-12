import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Sidebar from '@/components/Sidebar/Sidebar';
import TenantStyle from '@/components/tenant/TenantStyle';
import Provider from '@/lib/trpc/Provider';
import { auth } from '@/auth';
import { getTenantFromHeaders } from '@/lib/tenant';

export async function generateMetadata(): Promise<Metadata> {
  const tenant = getTenantFromHeaders(await headers());
  return {
    title: tenant ? `${tenant.name} | Dashboard` : 'Lumina | Dashboard Interno',
    description: tenant ? `Sistema de gestão de imóveis — ${tenant.name}` : 'Sistema de gestão de imóveis premium.',
    robots: { index: false, follow: false },
  };
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const tenant = getTenantFromHeaders(await headers());

  return (
    <Provider tenant={tenant}>
      <TenantStyle tenant={tenant} />
      <div className="flex flex-col md:flex-row h-screen overflow-hidden">
        <Sidebar user={session?.user} />
        <main className="flex-1 overflow-y-auto bg-background relative">{children}</main>
      </div>
    </Provider>
  );
}
