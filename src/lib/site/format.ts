/** URL-safe slug without accents: "São Paulo" -> "sao-paulo" */
export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

type SlugSource = {
  kind: string;
  bedrooms: number;
  type: string;
  neighborhood: string | null;
  city: string | null;
};

/** Descriptive slug used in property URLs, e.g. "apartamento-3-quartos-venda-centro-campinas" */
export function propertySlug(p: SlugSource) {
  const parts = [p.kind];
  if (p.bedrooms > 0) parts.push(`${p.bedrooms} ${p.bedrooms === 1 ? 'quarto' : 'quartos'}`);
  parts.push(p.type === 'Aluguel' ? 'aluguel' : 'venda');
  if (p.neighborhood) parts.push(p.neighborhood);
  if (p.city) parts.push(p.city);
  return slugify(parts.join(' '));
}

export function propertyPath(p: SlugSource & { id: string }) {
  return `/imovel/${p.id}/${propertySlug(p)}`;
}

/** Absolute site URL, used for canonical links, sitemap and share links. */
export function siteUrl(path = '') {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
    'http://localhost:3000'
  ).replace(/\/$/, '');
  return `${base}${path}`;
}
