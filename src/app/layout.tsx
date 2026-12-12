import type { Metadata } from 'next';
import { Outfit, Geist } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/Sidebar/Sidebar';
import Provider from '@/lib/trpc/Provider';
import { auth } from '@/auth';
import { cn } from "@/lib/utils";
import { headers } from 'next/headers';
import { getTenantFromHeaders, type Tenant } from '@/lib/tenant';

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const tenant = getTenantFromHeaders(headersList);

  return {
    title: tenant ? `${tenant.name} | Dashboard` : 'Lumina | Dashboard Interno',
    description: tenant
      ? `Sistema de gestão de imóveis — ${tenant.name}`
      : 'Sistema de gestão de imóveis premium.',
  };
}

function TenantStyleInjector({ tenant }: { tenant: Tenant | null }) {
  if (!tenant?.primaryColor) return null;

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
          :root {
            --primary: ${tenant.primaryColor};
            --ring: ${tenant.primaryColor};
            --chart-1: ${tenant.primaryColor};
            --sidebar-primary: ${tenant.primaryColor};
            --sidebar-ring: ${tenant.primaryColor};
          }
          .dark {
            --primary: ${tenant.primaryColor};
            --ring: ${tenant.primaryColor};
            --chart-1: ${tenant.primaryColor};
            --sidebar-primary: ${tenant.primaryColor};
            --sidebar-ring: ${tenant.primaryColor};
          }
        `,
      }}
    />
  );
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  const headersList = await headers();
  const tenant = getTenantFromHeaders(headersList);

  return (
    <html lang="pt-BR" className={cn("h-full", "antialiased", outfit.variable, "font-sans", geist.variable)}>
      <head>
        <TenantStyleInjector tenant={tenant} />
      </head>
      <body className="h-full bg-background text-foreground overflow-hidden">
        <Provider tenant={tenant}>
          <div className="flex flex-col md:flex-row h-screen overflow-hidden">
            <Sidebar user={session?.user} />
            <main className="flex-1 overflow-y-auto bg-background relative">
              {children}
            </main>
          </div>
        </Provider>
      </body>
    </html>
  );
}

