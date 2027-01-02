import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { getSiteProperties, getSiteSettings } from '@/lib/site/data';
import ListingView, { listingTitle, resolveLocationNames } from '@/components/site/ListingView';
import { sitePath } from '@/lib/site/url';
import { listingMetadata, readFilters } from './listing';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { filters, page } = readFilters(await searchParams);
  const [settings, all] = await Promise.all([getSiteSettings(), getSiteProperties()]);
  const title = listingTitle(filters, resolveLocationNames(all, filters));
  return listingMetadata(
    '/imoveis',
    filters,
    page,
    title,
    `${title} com ${settings.company.name}. Veja fotos, valores e fale direto pelo WhatsApp.`
  );
}

export default async function ImoveisPage({ searchParams }: Props) {
  const { filters, page } = readFilters(await searchParams);

  // A city (and neighbourhood) chosen in the search form gets its own clean URL.
  if (filters.cidade) {
    const { cidade, bairro, ...rest } = filters;
    const params = new URLSearchParams(Object.entries(rest).filter(([, v]) => v) as [string, string][]);
    const qs = params.toString();
    permanentRedirect(await sitePath(`/imoveis/${cidade}${bairro ? `/${bairro}` : ''}${qs ? `?${qs}` : ''}`));
  }

  const [settings, all] = await Promise.all([getSiteSettings(), getSiteProperties()]);
  return <ListingView all={all} settings={settings} filters={filters} basePath="/imoveis" page={page} />;
}
