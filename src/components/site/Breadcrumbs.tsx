import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { siteUrl } from '@/lib/site/url';
import JsonLd from './JsonLd';

export type Crumb = { name: string; href: string };

/** Visible breadcrumbs + BreadcrumbList structured data for Google. */
export default async function Breadcrumbs({ items }: { items: Crumb[] }) {
  const urls = await Promise.all(items.map((c) => siteUrl(c.href)));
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
            <li key={c.href} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="w-3.5 h-3.5" />}
              {i === items.length - 1 ? (
                <span aria-current="page" className="text-foreground">
                  {c.name}
                </span>
              ) : (
                <Link href={c.href} className="hover:text-foreground">
                  {c.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
