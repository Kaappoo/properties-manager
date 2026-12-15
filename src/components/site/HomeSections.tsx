import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MapPin, Quote } from 'lucide-react';
import type { SiteSection, SiteSettings } from '@/lib/site/settings';
import type { PublicProperty } from '@/lib/site/data';
import { PropertyGrid } from './PropertyCard';
import SearchForm from './SearchForm';
import WhatsAppButton from './WhatsAppButton';
import LeadForm from './LeadForm';
import ContactList from './ContactList';

type CityGroup = { slug: string; name: string; count: number; neighborhoods: { slug: string; name: string; count: number }[] };

export type HomeData = {
  settings: SiteSettings;
  properties: PublicProperty[]; // active only
  locations: CityGroup[];
};

export function SectionHeading({ title, subtitle, center = false }: { title: string; subtitle?: string; center?: boolean }) {
  if (!title && !subtitle) return null;
  return (
    <div className={`mb-10 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      {title && <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight">{title}</h2>}
      {subtitle && <p className="mt-3 text-muted-foreground text-base md:text-lg">{subtitle}</p>}
    </div>
  );
}

function Hero({ section, data }: { section: SiteSection; data: HomeData }) {
  const { settings, properties, locations } = data;
  const fallback = properties.find((p) => p.featured && p.image)?.image ?? properties.find((p) => p.image)?.image;
  const image = section.imageUrl || fallback;
  return (
    <section className="relative isolate overflow-hidden">
      {image ? (
        <>
          <Image src={image} alt="" fill preload sizes="100vw" className="object-cover -z-20" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/70 via-black/50 to-black/70" />
        </>
      ) : (
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary-soft via-background to-background" />
      )}
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-32 ${image ? 'text-white' : ''}`}>
        <div className="max-w-3xl">
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05]">{section.title || settings.company.name}</h1>
          {section.subtitle && <p className={`mt-5 text-lg md:text-xl ${image ? 'text-white/85' : 'text-muted-foreground'}`}>{section.subtitle}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/imoveis"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-[var(--radius)] bg-primary text-primary-foreground font-semibold hover:bg-primary-strong transition-colors"
            >
              Ver imóveis <ArrowRight className="w-4 h-4" />
            </Link>
            <WhatsAppButton
              contacts={settings.whatsapp.contacts}
              message={settings.whatsapp.defaultMessage}
              fallback={{ href: contactHref(settings), label: 'Fale com um corretor' }}
            />
          </div>
        </div>
        <div className="mt-10 max-w-4xl rounded-[var(--radius)] bg-card text-card-foreground p-3 shadow-xl border border-border">
          <SearchForm
            cities={locations.map((c) => ({ slug: c.slug, name: c.name }))}
            showRent={settings.navigation.showRent}
            showSale={settings.navigation.showSale}
          />
        </div>
      </div>
    </section>
  );
}

function PropertiesSection({ section, data, mode }: { section: SiteSection; data: HomeData; mode: 'featured' | 'latest' }) {
  const { properties, settings } = data;
  let list = mode === 'featured' ? properties.filter((p) => p.featured) : properties;
  if (mode === 'featured' && list.length === 0) list = properties; // nothing marked yet: show newest
  list = list.slice(0, section.limit);
  if (list.length === 0) return null;
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeading title={section.title} subtitle={section.subtitle} />
        <Link href="/imoveis" className="-mt-6 mb-8 sm:mt-0 sm:mb-10 inline-flex items-center gap-1 min-h-11 self-start sm:self-auto text-sm font-semibold text-primary hover:underline shrink-0">
          Ver todos <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      <PropertyGrid properties={list} listing={settings.listing} />
    </section>
  );
}

function Neighborhoods({ section, data }: { section: SiteSection; data: HomeData }) {
  const items = data.locations.flatMap((c) =>
    c.neighborhoods.length > 0
      ? c.neighborhoods.map((n) => ({ href: `/imoveis/${c.slug}/${n.slug}`, name: n.name, sub: c.name, count: n.count }))
      : [{ href: `/imoveis/${c.slug}`, name: c.name, sub: '', count: c.count }]
  );
  if (items.length === 0) return null;
  return (
    <section className="bg-muted border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <SectionHeading title={section.title} subtitle={section.subtitle} />
        <ul className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.slice(0, 12).map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                className="flex items-center gap-3 rounded-[var(--radius)] border border-border bg-card p-4 hover:border-primary transition-colors"
              >
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span className="min-w-0">
                  <span className="block font-semibold truncate">{n.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {n.sub ? `${n.sub} · ` : ''}
                    {n.count} {n.count === 1 ? 'imóvel' : 'imóveis'}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function About({ section, settings }: { section: SiteSection; settings: SiteSettings }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
      <div className={`grid gap-10 items-center ${section.imageUrl ? 'md:grid-cols-2' : ''}`}>
        {section.imageUrl && (
          <div className="relative aspect-[4/3] rounded-[var(--radius)] overflow-hidden bg-muted">
            <Image src={section.imageUrl} alt={settings.company.name} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
        )}
        <div className={section.imageUrl ? '' : 'max-w-3xl'}>
          <SectionHeading title={section.title} subtitle={section.subtitle} />
          <div className="-mt-4 space-y-4 text-muted-foreground leading-relaxed whitespace-pre-line">{section.text}</div>
          {settings.company.creci && <p className="mt-6 text-sm font-medium">CRECI {settings.company.creci}</p>}
        </div>
      </div>
    </section>
  );
}

function Testimonials({ section, settings }: { section: SiteSection; settings: SiteSettings }) {
  if (settings.testimonials.length === 0) return null;
  return (
    <section className="bg-muted border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <SectionHeading title={section.title} subtitle={section.subtitle} center />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {settings.testimonials.map((t) => (
            <figure key={t.id} className="rounded-[var(--radius)] border border-border bg-card p-6">
              <Quote className="w-6 h-6 text-primary mb-3" />
              <blockquote className="text-sm leading-relaxed">{t.text}</blockquote>
              <figcaption className="mt-4 font-semibold text-sm">{t.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The home page's own contact section when it's on, else the contact page. */
function contactHref(settings: SiteSettings) {
  return settings.sections.some((s) => s.type === 'contact' && s.enabled) ? '#contato' : '/contato';
}

function Cta({ section, settings }: { section: SiteSection; settings: SiteSettings }) {
  // A WhatsApp call-out by definition (its copy talks about WhatsApp): skip it without contacts.
  if (settings.whatsapp.contacts.length === 0) return null;
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="rounded-[var(--radius)] bg-primary text-primary-foreground px-6 py-10 md:px-12 md:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="font-heading text-2xl md:text-3xl font-bold">{section.title}</h2>
          {section.subtitle && <p className="mt-2 opacity-85">{section.subtitle}</p>}
        </div>
        <WhatsAppButton
          contacts={settings.whatsapp.contacts}
          message={settings.whatsapp.defaultMessage}
          className="shrink-0"
        />
      </div>
    </section>
  );
}

export function ContactSection({ section, settings }: { section: Pick<SiteSection, 'title' | 'subtitle'>; settings: SiteSettings }) {
  return (
    <section id="contato" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20 scroll-mt-24">
      <SectionHeading title={section.title} subtitle={section.subtitle} />
      <div className="grid gap-8 lg:grid-cols-2">
        <ContactList settings={settings} />
        <div className="rounded-[var(--radius)] border border-border bg-card p-6">
          <p className="font-heading text-lg font-semibold mb-4">Envie uma mensagem</p>
          <LeadForm />
        </div>
      </div>
    </section>
  );
}

export default function HomeSections({ data }: { data: HomeData }) {
  return (
    <>
      {data.settings.sections
        .filter((s) => s.enabled)
        .map((section) => {
          switch (section.type) {
            case 'hero':
              return <Hero key={section.id} section={section} data={data} />;
            case 'featured':
              return <PropertiesSection key={section.id} section={section} data={data} mode="featured" />;
            case 'latest':
              return <PropertiesSection key={section.id} section={section} data={data} mode="latest" />;
            case 'neighborhoods':
              return <Neighborhoods key={section.id} section={section} data={data} />;
            case 'about':
              return <About key={section.id} section={section} settings={data.settings} />;
            case 'testimonials':
              return <Testimonials key={section.id} section={section} settings={data.settings} />;
            case 'cta':
              return <Cta key={section.id} section={section} settings={data.settings} />;
            case 'contact':
              return <ContactSection key={section.id} section={section} settings={data.settings} />;
            default:
              return null;
          }
        })}
    </>
  );
}
