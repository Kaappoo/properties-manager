import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSiteProperties, getSiteSettings } from '@/lib/site/data';
import { slugify } from '@/lib/site/format';
import ListingView, { listingTitle, resolveLocationNames } from '@/components/site/ListingView';
import { listingMetadata, readFilters } from '../../listing';

type Props = {
  params: Promise<{ cidade: string; bairro: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function load({ params, searchParams }: Props) {
  const { cidade, bairro } = await params;
  const { filters, page } = readFilters(await searchParams);
  const [settings, all] = await Promise.all([getSiteSettings(), getSiteProperties()]);
  const exists = all.some(
    (p) => p.city && p.neighborhood && slugify(p.city) === cidade && slugify(p.neighborhood) === bairro
  );
  return { settings, all, filters: { ...filters, cidade, bairro }, page, exists, path: `/imoveis/${cidade}/${bairro}` };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { settings, all, filters, page, exists, path } = await load(props);
  if (!exists) return {};
  const title = listingTitle(filters, resolveLocationNames(all, filters));
  return listingMetadata(
    path,
    filters,
    page,
    title,
    `${title}. Conheça as opções disponíveis com ${settings.company.name} e agende sua visita pelo WhatsApp.`
  );
}

export default async function BairroPage(props: Props) {
  const { settings, all, filters, page, exists, path } = await load(props);
  if (!exists) notFound();
  return <ListingView all={all} settings={settings} filters={filters} basePath={path} page={page} fixedLocation />;
}
