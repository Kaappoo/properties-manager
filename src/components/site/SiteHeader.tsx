import Link from 'next/link';
import type { SiteSettings } from '@/lib/site/settings';
import Logo from './Logo';
import MobileMenu from './MobileMenu';
import WhatsAppButton from './WhatsAppButton';

export function navLinks(nav: SiteSettings['navigation']) {
  return [
    { href: '/imoveis', label: 'Imóveis', show: true },
    { href: '/imoveis?tipo=Venda', label: 'Comprar', show: nav.showSale },
    { href: '/imoveis?tipo=Aluguel', label: 'Alugar', show: nav.showRent },
    { href: '/sobre', label: 'Sobre', show: nav.showAbout },
    { href: '/contato', label: 'Contato', show: nav.showContact },
  ].filter((l) => l.show);
}

export default function SiteHeader({ settings }: { settings: SiteSettings }) {
  const links = navLinks(settings.navigation);
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-4">
        <Logo company={settings.company} />
        <nav className="hidden md:flex items-center gap-7" aria-label="Menu principal">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <WhatsAppButton
              contacts={settings.whatsapp.contacts}
              message={settings.whatsapp.defaultMessage}
              label="WhatsApp"
              className="h-10 px-4 text-sm"
            />
          </div>
          <MobileMenu links={links} />
        </div>
      </div>
    </header>
  );
}
