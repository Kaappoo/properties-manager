import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSiteProperties, getSiteSettings } from '@/lib/site/data';
import { slugify } from '@/lib/site/format';
import ListingView, { listingTitle, resolveLocationNames } from '@/components/site/ListingView';
import { listingMetadata, readFilters } from '../listing';

type Props = {
  params: Promise<{ cidade: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function load({ params, searchParams }: Props) {
  const { cidade } = await params;
  const { filters, page } = readFilters(await searchParams);
  const [settings, all] = await Promise.all([getSiteSettings(), getSiteProperties()]);
  const exists = all.some((p) => p.city && slugify(p.city) === cidade);
  return { settings, all, filters: { ...filters, cidade, bairro: undefined }, page, exists, cidade };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { settings, all, filters, page, exists, cidade } = await load(props);
  if (!exists) return {};
  const title = listingTitle(filters, resolveLocationNames(all, filters));
  return listingMetadata(
    `/imoveis/${cidade}`,
    filters,
    page,
    title,
    `${title}: apartamentos, casas e oportunidades selecionadas por ${settings.company.name}. Atendimento pelo WhatsApp.`
  );
}

export default async function CidadePage(props: Props) {
  const { settings, all, filters, page, exists, cidade } = await load(props);
  if (!exists) notFound();
  return <ListingView all={all} settings={settings} filters={filters} basePath={`/imoveis/${cidade}`} page={page} fixedLocation />;
}
