import { Bath, BedDouble, CarFront, Maximize } from 'lucide-react';
import type { SiteSettings } from '@/lib/site/settings';
import type { PublicProperty } from '@/lib/site/data';

/** Bedrooms / bathrooms / parking / area, respecting what the company chose to show. */
export default function PropertySpecs({
  property: p,
  listing,
  size = 'sm',
}: {
  property: PublicProperty;
  listing: SiteSettings['listing'];
  size?: 'sm' | 'lg';
}) {
  const items = [
    listing.showBedrooms && p.bedrooms > 0 && { icon: BedDouble, value: p.bedrooms, label: p.bedrooms === 1 ? 'quarto' : 'quartos' },
    listing.showBathrooms && p.bathrooms > 0 && { icon: Bath, value: p.bathrooms, label: p.bathrooms === 1 ? 'banheiro' : 'banheiros' },
    listing.showParking && p.parkingSpots > 0 && { icon: CarFront, value: p.parkingSpots, label: p.parkingSpots === 1 ? 'vaga' : 'vagas' },
    listing.showArea && p.area > 0 && { icon: Maximize, value: `${p.area.toLocaleString('pt-BR')} m²`, label: 'área' },
  ].filter(Boolean) as { icon: typeof BedDouble; value: string | number; label: string }[];

  if (items.length === 0) return null;

  if (size === 'lg') {
    return (
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {items.map(({ icon: Icon, value, label }) => (
          <div key={label} className="rounded-[var(--radius)] border border-border bg-card p-4">
            <Icon className="w-5 h-5 text-primary mb-2" />
            <dd className="text-lg font-semibold">{value}</dd>
            <dt className="text-xs text-muted-foreground capitalize">{label}</dt>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {items.map(({ icon: Icon, value, label }) => (
        <li key={label} className="flex items-center gap-1.5" title={label}>
          <Icon className="w-4 h-4" />
          <span>
            {value}
            {typeof value === 'number' ? <span className="sr-only"> {label}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
