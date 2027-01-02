import Image from 'next/image';
import SiteLink from '@/components/site/SiteLink';
import { Building, MapPin } from 'lucide-react';
import type { SiteSettings } from '@/lib/site/settings';
import type { PublicProperty } from '@/lib/site/data';
import { formatPrice, propertyPath } from '@/lib/site/format';
import PropertySpecs from './PropertySpecs';
import SoldRibbon from './SoldRibbon';

export function locationLabel(p: PublicProperty, showAddress: boolean) {
  if (showAddress) return p.address;
  return [p.neighborhood, p.city].filter(Boolean).join(', ') || p.address.split(',').slice(-1)[0]?.trim() || '';
}

export function PriceLabel({ property: p, listing, className = '' }: { property: PublicProperty; listing: SiteSettings['listing']; className?: string }) {
  if (!listing.showPrice) return <span className={className}>Consulte</span>;
  return (
    <span className={className}>
      {formatPrice(p.price)}
      {p.type === 'Aluguel' && <span className="text-sm font-normal text-muted-foreground">/mês</span>}
    </span>
  );
}

export default function PropertyCard({
  property: p,
  listing,
  priority = false,
}: {
  property: PublicProperty;
  listing: SiteSettings['listing'];
  priority?: boolean;
}) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {p.image ? (
          <Image
            src={p.image}
            alt={p.title}
            fill
            preload={priority}
            loading={priority ? "eager" : undefined}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover transition-transform duration-500 group-hover:scale-105 ${p.isSold ? 'grayscale' : ''}`}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
            <Building className="w-10 h-10" />
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur-sm px-2.5 py-1 text-xs font-semibold uppercase tracking-wide">
            {p.type === 'Aluguel' ? 'Aluguel' : 'Venda'}
          </span>
          {!p.isSold && p.condition !== 'Seminovo' ? (
            <span className="rounded-full bg-primary text-primary-foreground shadow-sm px-2.5 py-1 text-xs font-semibold uppercase tracking-wide">{p.condition}</span>
          ) : null}
        </div>
        {p.isSold && <SoldRibbon />}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-primary">{p.kind}</p>
          <h3 className="font-heading text-lg font-semibold leading-snug mt-1 line-clamp-2">
            <SiteLink href={propertyPath(p)} className="after:absolute after:inset-0 after:rounded-[var(--radius)] focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-background">
              {p.title}
            </SiteLink>
          </h3>
          {locationLabel(p, listing.showAddress) && (
            <p className="mt-1.5 flex items-start gap-1.5 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
              <span className="line-clamp-1">{locationLabel(p, listing.showAddress)}</span>
            </p>
          )}
        </div>
        <PropertySpecs property={p} listing={listing} />
        <div className="mt-auto pt-3 border-t border-border flex items-end justify-between gap-2">
          <PriceLabel property={p} listing={listing} className="text-xl font-bold text-foreground" />
          {listing.showCondoFee && p.condoFee ? (
            <span className="text-xs text-muted-foreground">Cond. {formatPrice(p.condoFee)}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function PropertyGrid({
  properties,
  listing,
  priorityFirst = false,
  label,
}: {
  properties: PublicProperty[];
  listing: SiteSettings['listing'];
  priorityFirst?: boolean;
  /** Screen-reader heading for grids that sit right under the page h1 (keeps h1 → h2 → h3). */
  label?: string;
}) {
  return (
    <>
    {label && <h2 className="sr-only">{label}</h2>}
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((p, i) => (
        <PropertyCard key={p.id} property={p} listing={listing} priority={priorityFirst && i < 3} />
      ))}
    </div>
    </>
  );
}
