import type { MetadataRoute } from 'next';
import { getSiteProperties, listLocations } from '@/lib/site/data';
import { propertyPath } from '@/lib/site/format';
import { siteUrl as siteUrlFor } from '@/lib/site/url';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await siteUrlFor();
  const siteUrl = (path: string) => `${base}${path}`;
  const all = await getSiteProperties().catch(() => []);
  const active = all.filter((p) => p.isActive);
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl('/'), lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: siteUrl('/imoveis'), lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: siteUrl('/imoveis?tipo=Venda'), lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: siteUrl('/imoveis?tipo=Aluguel'), lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: siteUrl('/sobre'), changeFrequency: 'monthly', priority: 0.5 },
    { url: siteUrl('/contato'), changeFrequency: 'monthly', priority: 0.5 },
  ];

  for (const city of listLocations(all)) {
    pages.push({ url: siteUrl(`/imoveis/${city.slug}`), lastModified: now, changeFrequency: 'daily', priority: 0.8 });
    for (const n of city.neighborhoods) {
      pages.push({ url: siteUrl(`/imoveis/${city.slug}/${n.slug}`), lastModified: now, changeFrequency: 'weekly', priority: 0.7 });
    }
  }

  for (const p of active) {
    pages.push({
      url: siteUrl(propertyPath(p)),
      lastModified: new Date(p.createdAt),
      changeFrequency: 'weekly',
      priority: p.featured ? 0.8 : 0.7,
      images: [p.image, ...p.images].filter(Boolean).slice(0, 10),
    });
  }
  return pages;
}
