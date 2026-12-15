import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

// Any URL no other route matches lands here, so it gets the site's own
// branded 404 (header, footer, search) instead of Next's bare default page.
export const metadata: Metadata = {
  title: 'Página não encontrada',
  robots: { index: false, follow: true },
};

export default function UnknownSitePage() {
  notFound();
}
