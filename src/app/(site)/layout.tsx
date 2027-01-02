import type { Metadata, Viewport } from 'next';
import { getSiteProperties, getSiteSettings, listLocations } from '@/lib/site/data';
import { themeCssVariables, themeMode, themePrimary } from '@/lib/site/theme';
import { isPartnerView, sitePath, siteUrl } from '@/lib/site/url';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import WhatsAppButton from '@/components/site/WhatsAppButton';
import WhatsAppClickTracker from '@/components/site/WhatsAppClickTracker';
import Analytics from '@/components/site/Analytics';
import JsonLd from '@/components/site/JsonLd';

// Always render on request; the data itself is cached (see lib/site/data.ts)
// and refreshed the moment something is saved in the back-office.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  const homePath = await sitePath('/');
  const home = await siteUrl(homePath);
  const title = s.seo.title || `${s.company.name}${s.company.city ? ` | Imóveis em ${s.company.city}` : ' | Imóveis'}`;
  const description = s.seo.description || s.company.tagline || s.company.description;
  return {
    metadataBase: new URL(home),
    title: { default: title, template: `%s | ${s.company.name}` },
    description,
    keywords: s.seo.keywords ? s.seo.keywords.split(',').map((k) => k.trim()).filter(Boolean) : undefined,
    applicationName: s.company.name,
    alternates: { canonical: homePath },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName: s.company.name,
      title,
      description,
      url: home,
      images: s.seo.ogImageUrl ? [{ url: s.seo.ogImageUrl, width: 1200, height: 630 }] : undefined,
    },
    twitter: { card: 'summary_large_image' },
    robots: { index: true, follow: true },
    verification: s.seo.googleSiteVerification ? { google: s.seo.googleSiteVerification } : undefined,
  };
}

export async function generateViewport(): Promise<Viewport> {
  const s = await getSiteSettings();
  return { themeColor: themePrimary(s.theme) };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, properties] = await Promise.all([getSiteSettings(), getSiteProperties().catch(() => [])]);
  const cities = listLocations(properties).map((c) => ({ slug: c.slug, name: c.name }));
  const { company } = settings;
  const home = await siteUrl('/');
  const partner = await isPartnerView();

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: company.name,
    description: company.description || company.tagline,
    url: home,
    ...(company.logoUrl && { logo: company.logoUrl, image: company.logoUrl }),
    ...(company.email && { email: company.email }),
    ...((company.phone || settings.whatsapp.contacts[0]) && {
      telephone: company.phone || `+${settings.whatsapp.contacts[0].phone}`,
    }),
    ...(company.address && {
      address: {
        '@type': 'PostalAddress',
        streetAddress: company.address,
        addressLocality: company.city || undefined,
        addressRegion: company.state || undefined,
        addressCountry: 'BR',
      },
    }),
    sameAs: [company.instagram, company.facebook].filter(Boolean),
  };

  return (
    <div
      className="site-theme min-h-screen flex flex-col bg-background text-foreground"
      data-mode={themeMode(settings.theme)}
      data-font={settings.theme.font}
      style={themeCssVariables(settings.theme) as React.CSSProperties}
    >
      {!partner && <JsonLd data={organization} />}
      <SiteHeader settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} cities={cities} />
      {settings.whatsapp.floatingButton && (
        <WhatsAppButton contacts={settings.whatsapp.contacts} message={settings.whatsapp.defaultMessage} variant="floating" />
      )}
      <WhatsAppClickTracker />
      <Analytics tracking={settings.tracking} />
    </div>
  );
}
