import type { Metadata } from 'next';
import { Outfit, Geist, Playfair_Display, Lora } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { siteUrl } from '@/lib/site/format';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  display: 'swap',
});

// Heading fonts the company can choose for the public site (Site > Aparência).
// Not preloaded: the browser only downloads the one actually used.
const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

const lora = Lora({
  variable: '--font-lora',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: 'Lumina | Dashboard Interno',
  description: 'Sistema de gestão de imóveis premium.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={cn('antialiased', outfit.variable, 'font-sans', geist.variable, playfair.variable, lora.variable)}
    >
      <body className="bg-background text-foreground">{children}</body>
    </html>
  );
}
