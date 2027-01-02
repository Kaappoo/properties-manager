import Image from 'next/image';
import SiteLink from '@/components/site/SiteLink';
import type { SiteSettings } from '@/lib/site/settings';

export default function Logo({ company, className = '' }: { company: SiteSettings['company']; className?: string }) {
  return (
    <SiteLink href="/" className={`flex items-center gap-3 min-w-0 min-h-11 ${className}`} aria-label={`${company.name} - página inicial`}>
      {company.logoUrl ? (
        <Image src={company.logoUrl} alt={company.name} width={180} height={60} className="h-10 w-auto object-contain" preload />
      ) : (
        <>
          <span className="h-10 min-w-10 px-2 rounded-[var(--radius)] bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
            {company.shortName || company.name.charAt(0)}
          </span>
          <span className="font-heading text-lg md:text-xl font-bold tracking-tight truncate">{company.name}</span>
        </>
      )}
    </SiteLink>
  );
}
