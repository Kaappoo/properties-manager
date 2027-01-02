import { createHash } from 'node:crypto';
import type { Metadata } from 'next';
import SiteLink from '@/components/site/SiteLink';
import { notFound, permanentRedirect } from 'next/navigation';
import { CheckCircle2, Hash, Layers, MapPin, Building2, Receipt } from 'lucide-react';
import { getPropertyForSite, getSiteProperties, getSiteSettings } from '@/lib/site/data';
import { formatPrice, propertyPath, propertySlug, slugify } from '@/lib/site/format';
import { isPartnerView, sitePath, siteUrl } from '@/lib/site/url';
import Gallery from '@/components/site/Gallery';
import PropertySpecs from '@/components/site/PropertySpecs';
import { PriceLabel, PropertyGrid, locationLabel } from '@/components/site/PropertyCard';
import WhatsAppButton from '@/components/site/WhatsAppButton';
import LeadForm from '@/components/site/LeadForm';
import Breadcrumbs from '@/components/site/Breadcrumbs';
import JsonLd from '@/components/site/JsonLd';
import ShareButton from '@/components/site/ShareButton';

/** Partners have no contact button, so sharing is the page's main action. */
const SHARE_PRIMARY = 'w-full h-12 bg-primary text-primary-foreground font-semibold hover:bg-primary-strong [&_svg]:text-current';

type Props = { params: Promise<{ id: string; slug?: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [p, settings] = await Promise.all([getPropertyForSite(id), getSiteSettings()]);
  if (!p) return { title: 'Imóvel não encontrado', robots: { index: false } };

  const place = [p.neighborhood, p.city].filter(Boolean).join(', ');
  const title = `${p.title}${place ? ` - ${place}` : ''}`;
  const price = settings.listing.showPrice ? ` ${formatPrice(p.price)}${p.type === 'Aluguel' ? '/mês' : ''}.` : '';
  const specs = [
    p.bedrooms ? `${p.bedrooms} quartos` : '',
    p.area ? `${p.area} m²` : '',
    p.parkingSpots ? `${p.parkingSpots} vagas` : '',
  ]
    .filter(Boolean)
    .join(', ');
  const description = `${p.kind} ${p.type === 'Aluguel' ? 'para alugar' : 'à venda'}${place ? ` em ${place}` : ''}${specs ? `, ${specs}` : ''}.${price} ${p.description}`
    .replace(/\s+/g, ' ')
    .slice(0, 160);
  // Keeps the partner parameter: phones and chat apps share the canonical/og:url, not the address bar.
  const canonical = await sitePath(propertyPath(p));
  // Link preview card (WhatsApp etc.). The version changes whenever something shown on the
  // card changes, so apps that cache previews per image URL pick up the new one.
  const ogVersion = createHash('sha1')
    .update(
      JSON.stringify([p.title, p.price, p.type, p.kind, place, p.image, p.images[0], p.bedrooms, p.area, p.parkingSpots,
        p.isActive, p.isSold, settings.listing.showPrice, settings.theme, settings.company.name])
    )
    .digest('hex')
    .slice(0, 10);
  const ogImage = { url: `/api/og/imovel/${p.id}?v=${ogVersion}`, width: 1200, height: 630, alt: p.title, type: 'image/jpeg' };

  return {
    title,
    description,
    alternates: { canonical },
    // Replaces the layout's openGraph as a whole, so siteName and locale are repeated here.
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName: settings.company.name,
      title,
      description,
      url: canonical,
      images: [ogImage],
    },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage.url] },
    // Hidden, sold or deactivated listings (and partner links) stay reachable by link but out of Google.
    robots: p.showOnSite && p.isActive && !(await isPartnerView()) ? undefined : { index: false, follow: true },
  };
}

export default async function PropertyPage({ params }: Props) {
  const { id, slug } = await params;
  const [p, settings, all] = await Promise.all([getPropertyForSite(id), getSiteSettings(), getSiteProperties()]);
  if (!p) notFound();

  // Old links (/imovel/<id>) and outdated slugs go to the descriptive URL.
  const expected = propertySlug(p);
  if (slug?.[0] !== expected) permanentRedirect(await sitePath(propertyPath(p)));

  const { listing, whatsapp } = settings;
  const partner = await isPartnerView();
  const url = await siteUrl(await sitePath(propertyPath(p)));
  const message = whatsapp.propertyMessage.replaceAll('{imovel}', p.title).replaceAll('{link}', url);
  const images = [p.image, ...p.images].filter(Boolean);
  const unavailable = !p.isActive;

  const similar = all
    .filter((x) => x.isActive && x.id !== p.id && x.type === p.type)
    .map((x) => ({
      x,
      score:
        (x.city && x.city === p.city ? 2 : 0) +
        (x.neighborhood && x.neighborhood === p.neighborhood ? 2 : 0) +
        (x.kind === p.kind ? 1 : 0) -
        Math.abs(x.price - p.price) / Math.max(p.price, 1),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ x }) => x);

  const crumbs = [
    { name: 'Início', href: '/' },
    { name: 'Imóveis', href: '/imoveis' },
    ...(p.city ? [{ name: p.city, href: `/imoveis/${slugify(p.city)}` }] : []),
    ...(p.city && p.neighborhood ? [{ name: p.neighborhood, href: `/imoveis/${slugify(p.city)}/${slugify(p.neighborhood)}` }] : []),
    { name: p.title, href: propertyPath(p) },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p.title,
    description: p.description,
    url,
    image: images,
    datePosted: p.createdAt,
    ...(listing.showPrice && {
      offers: {
        '@type': 'Offer',
        price: p.price,
        priceCurrency: 'BRL',
        availability: p.isActive ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
        businessFunction: p.type === 'Aluguel' ? 'https://purl.org/goodrelations/v1#LeaseOut' : 'https://purl.org/goodrelations/v1#Sell',
      },
    }),
    about: {
      '@type': p.kind === 'Casa' ? 'House' : p.kind === 'Apartamento' || p.kind === 'Cobertura' ? 'Apartment' : 'Accommodation',
      ...(p.bedrooms && { numberOfBedrooms: p.bedrooms }),
      ...(p.bathrooms && { numberOfBathroomsTotal: p.bathrooms }),
      ...(p.area && { floorSize: { '@type': 'QuantitativeValue', value: p.area, unitCode: 'MTK' } }),
      address: {
        '@type': 'PostalAddress',
        ...(listing.showAddress && { streetAddress: p.address }),
        addressLocality: p.city ?? undefined,
        addressCountry: 'BR',
      },
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10 pb-28 lg:pb-10">
        <Breadcrumbs items={crumbs} />

        {unavailable && (
          <div className="mt-4 rounded-[var(--radius)] border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm">
            {p.isSold ? 'Este imóvel já foi vendido.' : 'Este imóvel não está mais disponível.'} {partner ? 'Veja opções parecidas abaixo.' : 'Veja opções parecidas abaixo ou fale com a gente.'}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 min-w-0 space-y-8">
            <Gallery images={images} title={p.title} sold={unavailable} soldRibbon={p.isSold} />

            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="rounded-full bg-primary-soft text-primary px-3 py-1 text-xs font-semibold uppercase tracking-wide">{p.kind}</span>
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold uppercase tracking-wide">{p.type === 'Aluguel' ? 'Aluguel' : 'Venda'}</span>
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold uppercase tracking-wide">{p.condition}</span>
              </div>
              <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight leading-tight">{p.title}</h1>
              {locationLabel(p, listing.showAddress) && (
                <p className="mt-3 flex items-start gap-2 text-muted-foreground">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  {locationLabel(p, listing.showAddress)}
                </p>
              )}
              <div className="mt-5 lg:hidden">
                <PriceLabel property={p} listing={listing} className="block text-3xl font-bold" />
                {listing.showCondoFee && p.condoFee ? (
                  <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <Receipt className="w-4 h-4" /> Condomínio {formatPrice(p.condoFee)}/mês
                  </p>
                ) : null}
              </div>
            </div>

            <PropertySpecs property={p} listing={listing} size="lg" />

            {(p.floor || (listing.showBuilder && p.builderName)) && (
              <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
                {p.floor ? (
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-primary" />
                    <dt className="text-muted-foreground">Andar:</dt>
                    <dd className="font-medium">{p.floor}º</dd>
                  </div>
                ) : null}
                {listing.showBuilder && p.builderName && (
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    <dt className="text-muted-foreground">Construtora:</dt>
                    <dd className="font-medium">{p.builderName}</dd>
                  </div>
                )}
              </dl>
            )}

            <section>
              <h2 className="font-heading text-2xl font-semibold mb-4">Sobre o imóvel</h2>
              <div className="text-muted-foreground leading-relaxed whitespace-pre-line">{p.description}</div>
            </section>

            {p.highlights.length > 0 && (
              <section>
                <h2 className="font-heading text-2xl font-semibold mb-4">Destaques</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {p.highlights.map((h, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="lg:col-span-4 min-w-0">
            <div className="lg:sticky lg:top-28 space-y-6">
              <div className="rounded-[var(--radius)] border border-border bg-card p-6 space-y-5 shadow-sm">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{p.type === 'Aluguel' ? 'Aluguel' : 'Valor de venda'}</p>
                  <PriceLabel property={p} listing={listing} className="block text-3xl font-bold mt-1" />
                  {listing.showCondoFee && p.condoFee ? (
                    <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <Receipt className="w-4 h-4" /> Condomínio {formatPrice(p.condoFee)}/mês
                    </p>
                  ) : null}
                </div>
                {!partner && (
                  <WhatsAppButton
                    contacts={whatsapp.contacts}
                    message={message}
                    propertyId={p.id}
                    label="Quero saber mais"
                    className="w-full"
                    fallback={{ href: '#contato', label: 'Quero saber mais', className: 'border-transparent bg-primary text-primary-foreground hover:bg-primary-strong hover:opacity-100' }}
                  />
                )}
                <ShareButton title={p.title} url={url} className={partner ? SHARE_PRIMARY : undefined} />
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Hash className="w-3.5 h-3.5" /> Código do imóvel: <span className="font-mono font-semibold">{p.id.slice(0, 8).toUpperCase()}</span>
                </p>
              </div>
              {!partner && (
                <div id="contato" className="rounded-[var(--radius)] border border-border bg-card p-6 scroll-mt-24">
                  <p className="font-heading text-lg font-semibold mb-1">Prefere que a gente te chame?</p>
                  <p className="text-sm text-muted-foreground mb-4">Deixe seu contato e retornamos rapidinho.</p>
                  <LeadForm propertyId={p.id} defaultMessage={`Tenho interesse no imóvel "${p.title}".`} />
                </div>
              )}
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="font-heading text-2xl md:text-3xl font-bold">Imóveis parecidos</h2>
              <SiteLink href="/imoveis" className="text-sm font-semibold text-primary hover:underline">
                Ver todos
              </SiteLink>
            </div>
            <PropertyGrid properties={similar} listing={listing} />
          </section>
        )}
      </div>

      {/* Phones: price + contact always one tap away (lead form when no WhatsApp is set up; share button for partners) */}
      <div
        data-mobile-cta
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-background/95 backdrop-blur p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-3"
      >
        <div className="min-w-0 flex-1">
          <PriceLabel property={p} listing={listing} className="block font-bold truncate" />
          <p className="text-xs text-muted-foreground truncate">{p.title}</p>
        </div>
        {partner ? (
          <ShareButton title={p.title} url={url} className={`${SHARE_PRIMARY} !w-auto px-5 shrink-0`} />
        ) : (
          <WhatsAppButton
            contacts={whatsapp.contacts}
            message={message}
            propertyId={p.id}
            label="WhatsApp"
            className="h-12 px-5 shrink-0"
            fallback={{ href: '#contato', label: 'Tenho interesse', className: 'border-transparent bg-primary text-primary-foreground hover:bg-primary-strong hover:opacity-100' }}
          />
        )}
      </div>
    </>
  );
}
