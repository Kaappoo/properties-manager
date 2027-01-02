import SiteLink from '@/components/site/SiteLink';
import { ChevronLeft, ChevronRight, SearchX } from 'lucide-react';
import { filterProperties, listLocations, type PropertyFilters, type PublicProperty } from '@/lib/site/data';
import type { SiteSettings } from '@/lib/site/settings';
import { slugify } from '@/lib/site/format';
import { isPartnerView } from '@/lib/site/url';
import { PropertyGrid } from './PropertyCard';
import SearchForm from './SearchForm';
import WhatsAppButton from './WhatsAppButton';
import Breadcrumbs from './Breadcrumbs';
import FiltersPanel from './FiltersPanel';

const PAGE_SIZE = 12;

const PLURAL: Record<string, string> = {
  Apartamento: 'Apartamentos',
  Casa: 'Casas',
  Cobertura: 'Coberturas',
  Terreno: 'Terrenos',
  'Sala Comercial': 'Salas comerciais',
  Loja: 'Lojas',
  Galpão: 'Galpões',
  Chácara: 'Chácaras',
};

/** Human, SEO-friendly title for a set of filters, e.g. "Apartamentos à venda em Centro, Campinas". */
export function listingTitle(f: PropertyFilters, names: { city?: string; neighborhood?: string }) {
  const kind = f.categoria ? PLURAL[f.categoria] ?? f.categoria : 'Imóveis';
  const deal = f.tipo === 'Venda' ? ' à venda' : f.tipo === 'Aluguel' ? ' para alugar' : '';
  const place = names.neighborhood
    ? ` em ${names.neighborhood}${names.city ? `, ${names.city}` : ''}`
    : names.city
      ? ` em ${names.city}`
      : '';
  return `${kind}${deal}${place}`;
}

export function resolveLocationNames(all: PublicProperty[], f: PropertyFilters) {
  const city = f.cidade ? all.find((p) => p.city && slugify(p.city) === f.cidade)?.city ?? undefined : undefined;
  const neighborhood = f.bairro
    ? all.find((p) => p.neighborhood && slugify(p.neighborhood) === f.bairro)?.neighborhood ?? undefined
    : undefined;
  return { city, neighborhood };
}

function pageHref(base: string, f: PropertyFilters, page: number) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v) params.set(k, v);
  if (page > 1) params.set('pagina', String(page));
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export default async function ListingView({
  all,
  settings,
  filters,
  basePath,
  page,
  fixedLocation = false,
}: {
  all: PublicProperty[];
  settings: SiteSettings;
  filters: PropertyFilters;
  /** Path the pagination links point to (keeps /imoveis/cidade URLs) */
  basePath: string;
  page: number;
  /** City/neighbourhood come from the URL path, not query string */
  fixedLocation?: boolean;
}) {
  const partner = await isPartnerView();
  const results = filterProperties(all, filters, { includeSold: settings.listing.showSold });
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);
  const pageItems = results.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const names = resolveLocationNames(all, filters);
  const locations = listLocations(all);
  const title = listingTitle(filters, names);
  const cityGroup = filters.cidade ? locations.find((c) => c.slug === filters.cidade) : undefined;

  // Query-string filters that are not part of the path
  const queryFilters: PropertyFilters = fixedLocation ? { ...filters, cidade: undefined, bairro: undefined } : filters;

  const crumbs = [{ name: 'Início', href: '/' }, { name: 'Imóveis', href: '/imoveis' }];
  if (names.city && filters.cidade) crumbs.push({ name: names.city, href: `/imoveis/${filters.cidade}` });
  if (names.neighborhood && filters.cidade && filters.bairro)
    crumbs.push({ name: names.neighborhood, href: `/imoveis/${filters.cidade}/${filters.bairro}` });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
      <Breadcrumbs items={crumbs} />
      <div className="mt-4 mb-8">
        <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted-foreground">
          {results.length === 0
            ? 'Nenhum imóvel encontrado com esses filtros.'
            : `${results.length} ${results.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`}
        </p>
      </div>

      <div className="mb-6">
      <FiltersPanel defaultOpen={results.length === 0} activeCount={[filters.tipo, filters.categoria, fixedLocation ? undefined : filters.cidade, filters.quartos].filter(Boolean).length}>
        <SearchForm
          compact
          cities={locations.map((c) => ({ slug: c.slug, name: c.name }))}
          values={filters}
          showRent={settings.navigation.showRent}
          showSale={settings.navigation.showSale}
        />
      </FiltersPanel>
      </div>

      {/* Phones: chips and sort options scroll sideways instead of stacking into a wall above the results */}
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between mb-8">
        {cityGroup && cityGroup.neighborhoods.length > 0 ? (
          <div className="-mx-4 px-4 flex gap-2 overflow-x-auto md:mx-0 md:px-0 md:flex-wrap md:overflow-visible [scrollbar-width:none]" role="group" aria-label="Bairros">
            {cityGroup.neighborhoods.map((n) => {
              const active = filters.bairro === n.slug;
              return (
                <SiteLink
                  key={n.slug}
                  href={active ? `/imoveis/${cityGroup.slug}` : `/imoveis/${cityGroup.slug}/${n.slug}`}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 whitespace-nowrap inline-flex items-center min-h-10 rounded-full border px-4 text-sm transition-colors ${active ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary'}`}
                >
                  {n.name} <span className="opacity-60">({n.count})</span>
                </SiteLink>
              );
            })}
          </div>
        ) : (
          <span className="hidden md:block" />
        )}
        <div className="-mx-4 px-4 flex items-center gap-2 text-sm overflow-x-auto md:mx-0 md:px-0 [scrollbar-width:none]" role="group" aria-label="Ordenar resultados">
          <span className="shrink-0 text-muted-foreground">Ordenar:</span>
          {[
            ['', 'Recentes'],
            ['menor-preco', 'Menor preço'],
            ['maior-preco', 'Maior preço'],
          ].map(([value, label]) => {
            const active = (filters.ordem ?? '') === value;
            return (
              <SiteLink
                key={value}
                href={pageHref(basePath, { ...queryFilters, ordem: value || undefined }, 1)}
                aria-current={active ? 'true' : undefined}
                className={`shrink-0 whitespace-nowrap inline-flex items-center min-h-10 rounded-full px-4 ${active ? 'bg-foreground text-background font-medium' : 'border border-border hover:bg-muted'}`}
                rel="nofollow"
              >
                {label}
              </SiteLink>
            );
          })}
        </div>
      </div>

      {pageItems.length > 0 ? (
        <PropertyGrid properties={pageItems} listing={settings.listing} priorityFirst label={`Resultados: ${title}`} />
      ) : (
        <div className="rounded-[var(--radius)] border border-dashed border-border p-10 md:p-16 text-center">
          <SearchX className="w-10 h-10 mx-auto text-muted-foreground mb-4" />
          <p className="font-heading text-xl font-semibold">Não encontrou o que procura?</p>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto">
            {partner ? 'Tente outros filtros ou veja todos os imóveis disponíveis.' : 'Temos opções que ainda não estão no site. Conte para a gente o que você precisa.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {!partner && (
              <WhatsAppButton
                contacts={settings.whatsapp.contacts}
                message={settings.whatsapp.defaultMessage}
                fallback={{ href: '/contato', label: 'Fale com a gente', className: 'border-transparent bg-primary text-primary-foreground hover:bg-primary-strong hover:opacity-100' }}
              />
            )}
            <SiteLink href="/imoveis" className="inline-flex items-center h-12 px-6 rounded-[var(--radius)] border border-border font-semibold hover:bg-muted">
              Limpar filtros
            </SiteLink>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Paginação">
          {current > 1 && (
            <SiteLink href={pageHref(basePath, queryFilters, current - 1)} className="inline-flex items-center gap-1 h-11 px-4 rounded-[var(--radius)] border border-border hover:bg-muted">
              <ChevronLeft className="w-4 h-4" /> Anterior
            </SiteLink>
          )}
          <span className="px-3 text-sm text-muted-foreground">
            Página {current} de {totalPages}
          </span>
          {current < totalPages && (
            <SiteLink href={pageHref(basePath, queryFilters, current + 1)} className="inline-flex items-center gap-1 h-11 px-4 rounded-[var(--radius)] border border-border hover:bg-muted">
              Próxima <ChevronRight className="w-4 h-4" />
            </SiteLink>
          )}
        </nav>
      )}
    </div>
  );
}
