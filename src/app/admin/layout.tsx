import type { Metadata } from 'next';
import Sidebar from '@/components/Sidebar/Sidebar';
import Provider from '@/lib/trpc/Provider';
import { auth } from '@/auth';

export const metadata: Metadata = {
  title: 'Lumina | Dashboard Interno',
  description: 'Sistema de gestão de imóveis premium.',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <Provider>
      <div className="flex flex-col md:flex-row h-screen overflow-hidden">
        <Sidebar user={session?.user} />
        <main className="flex-1 overflow-y-auto bg-background relative">{children}</main>
      </div>
    </Provider>
  );
}
