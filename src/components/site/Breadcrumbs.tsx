import SiteLink from '@/components/site/SiteLink';
import { ChevronRight } from 'lucide-react';
import { isPartnerView, sitePath, siteUrl } from '@/lib/site/url';
import JsonLd from './JsonLd';

export type Crumb = { name: string; href: string };

/** Visible breadcrumbs + BreadcrumbList structured data for Google. */
export default async function Breadcrumbs({ items: allItems }: { items: Crumb[] }) {
  // The partner view starts at the catalogue: there is no home page to go back to.
  const items = (await isPartnerView()) ? allItems.filter((c) => c.href !== '/') : allItems;
  const urls = await Promise.all(items.map(async (c) => siteUrl(await sitePath(c.href))));
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: items.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: c.name,
            item: urls[i],
          })),
        }}
      />
      <nav aria-label="Você está em" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          {items.map((c, i) => (
            <li
              key={c.href}
              // A long current-page name (a property title) wraps onto its own line on phones; the h1 just below repeats it.
              className={`flex items-center gap-1 ${i === items.length - 1 && c.name.length > 24 ? 'max-sm:hidden' : ''}`}
            >
              {i > 0 && <ChevronRight className="w-3.5 h-3.5" />}
              {i === items.length - 1 ? (
                <span aria-current="page" className="text-foreground line-clamp-1">
                  {c.name}
                </span>
              ) : (
                <SiteLink href={c.href} className="inline-flex items-center min-h-10 hover:text-foreground">
                  {c.name}
                </SiteLink>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
