import { Search } from 'lucide-react';
import { PROPERTY_KINDS } from '@/lib/site/constants';
import type { PropertyFilters } from '@/lib/site/data';
import { PARTNER_PARAM } from '@/lib/site/partner';
import { isPartnerView } from '@/lib/site/url';

type CityOption = { slug: string; name: string };

// 16px text on phones so iOS doesn't zoom into the page when a select is tapped.
const selectCls =
  'h-12 sm:h-11 w-full rounded-[var(--radius)] border border-border bg-background text-foreground px-3 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary';

/**
 * Plain GET form (works without JavaScript and keeps result URLs shareable/indexable).
 * Native selects are used on purpose: best experience on phones.
 */
export default async function SearchForm({
  cities,
  values = {},
  compact = false,
  showRent = true,
  showSale = true,
}: {
  cities: CityOption[];
  values?: PropertyFilters;
  compact?: boolean;
  showRent?: boolean;
  showSale?: boolean;
}) {
  const partner = await isPartnerView();
  return (
    <form action="/imoveis" method="get" className={`grid gap-3 ${compact ? 'sm:grid-cols-2 lg:grid-cols-5' : 'sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]'}`} role="search">
      {partner && <input type="hidden" name={PARTNER_PARAM} value="1" />}
      {showRent && showSale && (
        <label className="sr-only" htmlFor="sf-tipo">
          Negócio
        </label>
      )}
      {showRent && showSale ? (
        <select id="sf-tipo" name="tipo" defaultValue={values.tipo ?? ''} className={selectCls}>
          <option value="">Comprar ou alugar</option>
          <option value="Venda">Comprar</option>
          <option value="Aluguel">Alugar</option>
        </select>
      ) : null}
      <label className="sr-only" htmlFor="sf-categoria">
        Tipo de imóvel
      </label>
      <select id="sf-categoria" name="categoria" defaultValue={values.categoria ?? ''} className={selectCls}>
        <option value="">Todos os tipos</option>
        {PROPERTY_KINDS.map((k) => (
          <option key={k} value={k}>
            {k}
          </option>
        ))}
      </select>
      {cities.length > 0 && (
        <>
          <label className="sr-only" htmlFor="sf-cidade">
            Cidade
          </label>
          <select id="sf-cidade" name="cidade" defaultValue={values.cidade ?? ''} className={selectCls}>
            <option value="">Todas as cidades</option>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </>
      )}
      {compact && (
        <>
          <label className="sr-only" htmlFor="sf-quartos">
            Quartos
          </label>
          <select id="sf-quartos" name="quartos" defaultValue={values.quartos ?? ''} className={selectCls}>
            <option value="">Quartos</option>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n}+ quartos
              </option>
            ))}
          </select>
        </>
      )}
      <button
        type="submit"
        className="h-12 sm:h-11 inline-flex items-center justify-center gap-2 rounded-[var(--radius)] bg-primary text-primary-foreground px-6 font-semibold hover:bg-primary-strong transition-colors"
      >
        <Search className="w-4 h-4" /> Buscar
      </button>
    </form>
  );
}
