'use client';

import { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc/client';
import { type Property } from '@/services/propertyService';
import {
  Search,
  Plus,
  Eye,
  MapPin,
  Bed,
  Maximize,
  Pencil,
  Loader2,
  Building,
} from 'lucide-react';
import Link from 'next/link';
import { PROPERTY_CONDITIONS, type PropertyCondition } from '@/lib/site/constants';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader } from '@/components/ui/card';
import Image from 'next/image';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import NoWhatsappBanner from '@/components/admin/NoWhatsappBanner';
import ShareButton from '@/components/admin/ShareButton';
import { PARTNER_CATALOG_PATH } from '@/lib/site/partner';

type PropertyType = Property['type'];
type StatusFilter = 'Ativos' | 'Vendidos' | 'Desativados' | 'Todos';
const STATUS_FILTERS: StatusFilter[] = ['Ativos', 'Vendidos', 'Desativados', 'Todos'];

type ListItem = {
  id: string;
  title: string;
  address: string;
  image: string;
  type: PropertyType;
  price: number;
  bedrooms: number;
  area: number;
  condition: PropertyCondition;
  featured: boolean | null;
  showOnSite: boolean | null;
  soldAt: Date | string | null;
  deactivatedAt: Date | string | null;
  companyName: string | null;
};

const statusOf = (p: Pick<ListItem, 'soldAt' | 'deactivatedAt'>) =>
  p.soldAt ? 'Vendidos' : p.deactivatedAt ? 'Desativados' : 'Ativos';

const chipBase = 'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold leading-5';

/** Sold / deactivated wins over condition: it is what the realtor needs to see first. */
function StatusChip({ p }: { p: ListItem }) {
  if (p.soldAt) return <span className={`${chipBase} border-red-500/30 bg-red-500/15 text-red-800 dark:text-red-300`}>Vendido</span>;
  if (p.deactivatedAt) return <span className={`${chipBase} border-orange-500/30 bg-orange-500/15 text-orange-800 dark:text-orange-300`}>Desativado</span>;
  const cls =
    p.condition === 'Novo'
      ? 'bg-primary/15 text-primary-ink border-primary/30'
      : p.condition === 'Na planta'
        ? 'bg-amber-400/10 text-amber-800 dark:text-amber-300 border-amber-400/25'
        : 'bg-emerald-400/10 text-emerald-800 dark:text-emerald-300 border-emerald-400/25';
  return <span className={`${chipBase} ${cls}`}>{p.condition}</span>;
}

function SiteFlags({ p }: { p: ListItem }) {
  if (!p.featured && p.showOnSite !== false) return null;
  return (
    <>
      {p.featured && <span className={`${chipBase} border-primary/25 bg-primary/10 text-primary-ink`}>Destaque no site</span>}
      {p.showOnSite === false && <span className={`${chipBase} border-foreground/15 bg-foreground/5 text-foreground/70`}>Oculto no site</span>}
    </>
  );
}

function Thumb({ p, size }: { p: ListItem; size: number }) {
  return (
    <div
      className="rounded-lg overflow-hidden shrink-0 border border-border relative bg-foreground/5"
      style={{ width: size, height: size }}
    >
      {p.image ? (
        <Image src={p.image} alt="" width={size} height={size} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <Building className="w-5 h-5 text-foreground/30" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

const price = (p: ListItem) => `R$ ${p.price.toLocaleString('pt-BR')}`;

export default function Home() {
  const { data: properties = [], isLoading: loading } = trpc.property.list.useQuery();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'Todos' | PropertyType>('Todos');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Ativos');
  const [conditionFilter, setConditionFilter] = useState<'Todos' | PropertyCondition>('Todos');

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = { Ativos: 0, Vendidos: 0, Desativados: 0, Todos: properties.length };
    for (const p of properties) counts[statusOf(p)]++;
    return counts;
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return properties.filter((prop) => {
      if (statusFilter !== 'Todos' && statusOf(prop) !== statusFilter) return false;
      if (query) {
        const haystack = [prop.title, prop.address, prop.id, prop.neighborhood ?? '', prop.city ?? ''].join(' ').toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (typeFilter !== 'Todos' && prop.type !== typeFilter) return false;
      if (conditionFilter !== 'Todos' && prop.condition !== conditionFilter) return false;
      return true;
    });
  }, [properties, searchQuery, typeFilter, statusFilter, conditionFilter]);

  const count = filteredProperties.length;
  const countLabel = `${count} ${count === 1 ? 'imóvel' : 'imóveis'}${statusFilter !== 'Todos' ? ` ${statusFilter.toLowerCase().replace(/s$/, count === 1 ? '' : 's')}` : ''}`;

  const segmentCls = (active: boolean) =>
    `h-8 text-xs px-3 rounded-md ${active ? 'bg-primary/20 text-primary-ink hover:bg-primary/30' : 'text-foreground/70 hover:text-foreground'}`;

  return (
    <div className="px-4 py-6 md:p-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Imóveis</h1>
          <p className="text-sm text-foreground/70 mt-1" aria-live="polite">
            {loading ? 'Carregando…' : countLabel}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 shrink-0">
          <ShareButton url={PARTNER_CATALOG_PATH} title="Catálogo de imóveis" label="Compartilhar com parceiro" />
          <Link href="/admin/cadastro" className={buttonVariants({ size: 'lg' })}>
            <Plus className="w-5 h-5" aria-hidden="true" />
            Novo imóvel
          </Link>
        </div>
      </div>

      <div className="mb-5 md:mb-6 empty:hidden">
        <NoWhatsappBanner />
      </div>

      <Card className="border-border bg-foreground/[0.02] overflow-hidden">
        <CardHeader className="p-0">
          {/* Filters */}
          <div className="p-4 md:p-6 border-b border-border flex flex-col xl:flex-row xl:items-center justify-between gap-3 md:gap-4">
            <div className="relative flex-1 xl:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/60 z-10 pointer-events-none" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Pesquisar imóveis"
                placeholder="Pesquisar título, endereço ou código"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Compact selects below md */}
            <div className="grid grid-cols-3 gap-2 md:hidden">
              <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val as StatusFilter)}>
                <SelectTrigger aria-label="Filtrar por situação" className="text-sm border-border bg-foreground/5 text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_FILTERS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s} ({statusCounts[s]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={(val) => setTypeFilter(val as typeof typeFilter)}>
                <SelectTrigger aria-label="Filtrar por negócio" className="text-sm border-border bg-foreground/5 text-foreground">
                  <SelectValue>{typeFilter === 'Todos' ? 'Negócio' : typeFilter}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Todos">Venda e aluguel</SelectItem>
                  <SelectItem value="Venda">Venda</SelectItem>
                  <SelectItem value="Aluguel">Aluguel</SelectItem>
                </SelectContent>
              </Select>

              <Select value={conditionFilter} onValueChange={(val) => setConditionFilter(val as typeof conditionFilter)}>
                <SelectTrigger aria-label="Filtrar por estado do imóvel" className="text-sm border-border bg-foreground/5 text-foreground">
                  <SelectValue>{conditionFilter === 'Todos' ? 'Estado' : conditionFilter}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Todos">Todos os estados</SelectItem>
                  {PROPERTY_CONDITIONS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Segmented groups at md+ */}
            <div className="hidden md:flex flex-wrap items-center gap-2">
              <div role="group" aria-label="Situação" className="flex bg-foreground/5 p-1 rounded-lg border border-border">
                {STATUS_FILTERS.map((s) => (
                  <Button
                    key={s}
                    variant="ghost"
                    size="sm"
                    aria-pressed={statusFilter === s}
                    onClick={() => setStatusFilter(s)}
                    className={segmentCls(statusFilter === s)}
                  >
                    {s}
                    <span className="tabular-nums opacity-70">{statusCounts[s]}</span>
                  </Button>
                ))}
              </div>
              <div role="group" aria-label="Negócio" className="flex bg-foreground/5 p-1 rounded-lg border border-border">
                {(['Todos', 'Venda', 'Aluguel'] as const).map((t) => (
                  <Button
                    key={t}
                    variant="ghost"
                    size="sm"
                    aria-pressed={typeFilter === t}
                    onClick={() => setTypeFilter(t)}
                    className={segmentCls(typeFilter === t)}
                  >
                    {t}
                  </Button>
                ))}
              </div>
              <div role="group" aria-label="Estado do imóvel" className="flex bg-foreground/5 p-1 rounded-lg border border-border">
                {(['Todos', ...PROPERTY_CONDITIONS] as const).map((c) => (
                  <Button
                    key={c}
                    variant="ghost"
                    size="sm"
                    aria-pressed={conditionFilter === c}
                    onClick={() => setConditionFilter(c)}
                    className={segmentCls(conditionFilter === c)}
                  >
                    {c}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>

        {loading ? (
          <div className="h-40 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-primary-ink animate-spin" aria-label="Carregando imóveis" />
          </div>
        ) : count === 0 ? (
          <p className="px-6 py-14 text-center text-sm text-foreground/70">
            Nenhum imóvel encontrado com os filtros atuais.
          </p>
        ) : (
          <>
            {/* Card list below lg (the sidebar leaves too little room for the table at md) */}
            <ul className="lg:hidden divide-y divide-border md:grid md:grid-cols-2 md:divide-y-0 md:gap-px md:bg-foreground/5">
              {filteredProperties.map((prop) => (
                <li key={prop.id} className="relative flex items-center gap-1 bg-background/40 md:bg-background">
                  <Link
                    href={`/admin/property/${prop.id}`}
                    className="flex flex-1 min-w-0 items-center gap-3 p-3 pr-0 active:bg-foreground/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                  >
                    <Thumb p={prop} size={72} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold leading-snug text-foreground line-clamp-2">{prop.title}</p>
                      <p className="mt-0.5 text-sm font-bold text-foreground tabular-nums">
                        {price(prop)}
                        {prop.type === 'Aluguel' && <span className="font-normal text-foreground/70"> /mês</span>}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <StatusChip p={prop} />
                        <span className="text-xs text-foreground/70">{prop.type}</span>
                        <SiteFlags p={prop} />
                      </div>
                    </div>
                  </Link>
                  <Link
                    href={`/admin/cadastro/${prop.id}`}
                    aria-label={`Editar imóvel: ${prop.title}`}
                    className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'mr-2 text-foreground/70 hover:text-foreground' })}
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>

            {/* Table at lg+ */}
            <div className="hidden lg:block">
              <Table>
                <TableHeader className="bg-foreground/[0.01]">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="w-[40%]">Imóvel</TableHead>
                    <TableHead className="hidden xl:table-cell">Construtora</TableHead>
                    <TableHead>Situação</TableHead>
                    <TableHead>Preço</TableHead>
                    <TableHead className="hidden xl:table-cell">Características</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProperties.map((prop) => (
                    <TableRow key={prop.id} className="border-border hover:bg-foreground/[0.02] transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-4">
                          <Thumb p={prop} size={48} />
                          <div className="min-w-0 flex-1">
                            <Link
                              href={`/admin/property/${prop.id}`}
                              className="block text-sm font-semibold text-foreground truncate hover:text-primary-ink hover:underline underline-offset-4"
                            >
                              {prop.title}
                            </Link>
                            <p className="text-xs text-foreground/60 truncate flex items-center gap-1">
                              <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                              {prop.address}
                            </p>
                            {(prop.featured || prop.showOnSite === false) && (
                              <div className="flex gap-1.5 mt-1">
                                <SiteFlags p={prop} />
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <p className="text-sm text-foreground/70">{prop.companyName || '—'}</p>
                      </TableCell>
                      <TableCell>
                        <StatusChip p={prop} />
                        <p className="text-xs text-foreground/60 mt-1">{prop.type}</p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-bold text-foreground tabular-nums">{price(prop)}</p>
                        {prop.type === 'Aluguel' && <p className="text-xs text-foreground/60">por mês</p>}
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <div className="flex items-center gap-3 text-foreground/70">
                          <span className="flex items-center gap-1 text-xs">
                            <Bed className="w-3 h-3" aria-hidden="true" /> {prop.bedrooms}
                            <span className="sr-only">quartos</span>
                          </span>
                          <span className="flex items-center gap-1 text-xs">
                            <Maximize className="w-3 h-3" aria-hidden="true" /> {prop.area}m²
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/property/${prop.id}`}
                            aria-label={`Ver imóvel: ${prop.title}`}
                            title="Ver imóvel"
                            className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'md:size-9 text-foreground/70 hover:text-foreground' })}
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          </Link>
                          <Link
                            href={`/admin/cadastro/${prop.id}`}
                            aria-label={`Editar imóvel: ${prop.title}`}
                            title="Editar imóvel"
                            className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'md:size-9 text-foreground/70 hover:text-foreground' })}
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
