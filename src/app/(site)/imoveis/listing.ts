import type { Metadata } from 'next';
import type { PropertyFilters } from '@/lib/site/data';
import { isPartnerView, sitePath } from '@/lib/site/url';

type SearchParams = Record<string, string | string[] | undefined>;

const KEYS = ['tipo', 'categoria', 'cidade', 'bairro', 'quartos', 'precoMin', 'precoMax', 'q', 'ordem'] as const;

export function readFilters(sp: SearchParams): { filters: PropertyFilters; page: number } {
  const one = (k: string) => {
    const v = sp[k];
    const s = Array.isArray(v) ? v[0] : v;
    return s && s.length <= 100 ? s : undefined;
  };
  const filters: PropertyFilters = {};
  for (const k of KEYS) {
    const v = one(k);
    if (v) filters[k] = v;
  }
  return { filters, page: Number(one('pagina')) || 1 };
}

/**
 * Canonical URL & indexing rules for listing pages: deal type, property kind and
 * location produce indexable landing pages (great for Google Ads too); narrow
 * filters (price, bedrooms, sorting, free text, pagination) are noindex.
 * The partner view is noindex too, and its canonical keeps the partner parameter:
 * phones and chat apps share the canonical/og:url instead of the address bar.
 */
export async function listingMetadata(
  path: string,
  filters: PropertyFilters,
  page: number,
  title: string,
  description: string
): Promise<Metadata> {
  const params = new URLSearchParams();
  if (filters.tipo) params.set('tipo', filters.tipo);
  if (filters.categoria) params.set('categoria', filters.categoria);
  const canonical = await sitePath(params.toString() ? `${path}?${params}` : path);
  const partner = await isPartnerView();
  if (partner) description = `${title}. Veja fotos, valores e detalhes de cada imóvel.`;
  const narrow = !!(filters.quartos || filters.precoMin || filters.precoMax || filters.q || filters.ordem || page > 1);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical },
    robots: narrow || partner ? { index: false, follow: true } : undefined,
  };
}
