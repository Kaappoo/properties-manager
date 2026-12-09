import type { Metadata } from 'next';
import { Suspense } from 'react';
import Provider from '@/lib/trpc/Provider';

export const metadata: Metadata = {
  title: 'Acesso | Dashboard Interno',
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  // Suspense: the login page reads search params (?from=, ?registered=).
  return (
    <Provider>
      <Suspense>{children}</Suspense>
    </Provider>
  );
}
