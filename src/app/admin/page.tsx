'use client';

import { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc/client';
import { type Property } from '@/services/propertyService';

type PropertyType = Property['type'];
import {
  Search,
  Plus,
  Eye,
  MapPin,
  Bed,
  Maximize,
  Edit,
  Loader2,
  Building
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
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Home() {
  const { data: properties = [], isLoading: loading } = trpc.property.list.useQuery();

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'Todos' | PropertyType>('Todos');
  const [statusFilter, setStatusFilter] = useState<'Ativos' | 'Vendidos' | 'Desativados' | 'Todos'>('Ativos');
  const [conditionFilter, setConditionFilter] = useState<'Todos' | PropertyCondition>('Todos');

  const filteredProperties = useMemo(() => {
    return properties.filter(prop => {
      const isSold = !!prop.soldAt;
      const isDeactivated = !!prop.deactivatedAt;
      const isActive = !isSold && !isDeactivated;


      if (statusFilter === 'Ativos' && !isActive) return false;
      if (statusFilter === 'Vendidos' && !isSold) return false;
      if (statusFilter === 'Desativados' && !isDeactivated) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (!prop.title.toLowerCase().includes(query) && !prop.address.toLowerCase().includes(query)) return false;
      }
      if (typeFilter !== 'Todos' && prop.type !== typeFilter) return false;
      if (conditionFilter !== 'Todos' && prop.condition !== conditionFilter) return false;
      return true;
    });
  }, [properties, searchQuery, typeFilter, statusFilter, conditionFilter]);



  return (
    <div className="p-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <Link href="/admin/cadastro" className={buttonVariants({ className: 'shadow-[0_0_20px_rgba(246,199,35,0.2)]' })}>
          <Plus className="w-5 h-5 mr-2" />
          Cadastrar Imóvel
        </Link>
      </div>


      {/* Main Content Area */}
      <Card className="border-white/5 bg-white/[0.02] overflow-hidden">
        <CardHeader className="p-0">
          {/* Filters Bar */}
          <div className="p-6 border-b border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 z-10" />
              <Input
                placeholder="Pesquisar título, endereço ou código..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-11"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              {/* Select inputs for Mobile / Tablet screens (< md) */}
              <div className="grid grid-cols-2 gap-2 w-full sm:grid-cols-3 md:hidden">
                <Select
                  value={statusFilter}
                  onValueChange={(val) => setStatusFilter(val as typeof statusFilter)}
                >
                  <SelectTrigger className="h-9 text-xs border-white/5 bg-white/5 text-white/90">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ativos">Ativos</SelectItem>
                    <SelectItem value="Vendidos">Vendidos</SelectItem>
                    <SelectItem value="Desativados">Desativados</SelectItem>
                    <SelectItem value="Todos">Todos Status</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={typeFilter}
                  onValueChange={(val) => setTypeFilter(val as typeof typeFilter)}
                >
                  <SelectTrigger className="h-9 text-xs border-white/5 bg-white/5 text-white/90">
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todos">Todos</SelectItem>
                    <SelectItem value="Venda">Venda</SelectItem>
                    <SelectItem value="Aluguel">Aluguel</SelectItem>
                  </SelectContent>
                </Select>

                <div className="col-span-2 sm:col-span-1">
                  <Select
                    value={conditionFilter}
                    onValueChange={(val) => setConditionFilter(val as typeof conditionFilter)}
                  >
                    <SelectTrigger className="h-9 text-xs border-white/5 bg-white/5 text-white/90">
                      <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Todos">Todos Estados</SelectItem>
                      {PROPERTY_CONDITIONS.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Segmented Button groups for Desktop / Large screens (>= md) */}
              <div className="hidden md:flex items-center gap-3">
                <div className="flex bg-white/5 p-1 rounded-lg border border-white/5">
                  {(['Ativos', 'Vendidos', 'Desativados', 'Todos'] as const).map(s => (
                    <Button
                      key={s}
                      variant={statusFilter === s ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setStatusFilter(s)}
                      className={`h-8 text-xs px-3 rounded-md ${statusFilter === s ? 'bg-primary/20 text-primary hover:bg-primary/30' : ''}`}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
                <div className="flex bg-white/5 p-1 rounded-lg border border-white/5">
                  {(['Todos', 'Venda', 'Aluguel'] as const).map(t => (
                    <Button
                      key={t}
                      variant={typeFilter === t ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setTypeFilter(t)}
                      className="h-8 text-xs px-4 rounded-md"
                    >
                      {t}
                    </Button>
                  ))}
                </div>
                <div className="flex bg-white/5 p-1 rounded-lg border border-white/5">
                  {(['Todos', ...PROPERTY_CONDITIONS] as const).map(c => (
                    <Button
                      key={c}
                      variant={conditionFilter === c ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setConditionFilter(c)}
                      className="h-8 text-xs px-4 rounded-md"
                    >
                      {c}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardHeader>

        {/* Table Area */}
        <div className="relative">
          <Table>
            <TableHeader className="bg-white/[0.01]">
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="w-[40%]">Imóvel</TableHead>
                <TableHead className="hidden md:table-cell">Construtora</TableHead>
                <TableHead className="hidden sm:table-cell">Estado</TableHead>

                <TableHead>Preço</TableHead>
                <TableHead className="hidden lg:table-cell">Características</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-40 text-center">
                    <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto" />
                  </TableCell>
                </TableRow>
              ) : filteredProperties.length > 0 ? (
                filteredProperties.map((prop) => (
                  <TableRow key={prop.id} className="border-white/5 hover:bg-white/[0.02] group transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-white/10 relative">
                          {prop.image ? (
                            <Image src={prop.image} alt={prop.title} width={48} height={48} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-white/5 flex items-center justify-center text-white/20">
                              <Building className="w-5 h-5 text-white/10" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link href={`/admin/property/${prop.id}`} className={buttonVariants({ variant: 'ghost', className: "px-0 py-0" })}>
                            <p className="text-sm font-semibold text-white truncate">{prop.title}</p>
                          </Link>
                          <p className="text-xs text-white/30 truncate flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {prop.address}
                          </p>
                          {(prop.featured || !prop.showOnSite) && (
                            <div className="flex gap-1.5 mt-1">
                              {prop.featured && (
                                <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-primary/15 text-primary">Destaque no site</span>
                              )}
                              {!prop.showOnSite && (
                                <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-white/5 text-white/40">Oculto no site</span>
                              )}
                            </div>
                          )}
                          {/* Mobile-only details (hidden on md and above) */}
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5 md:hidden">
                            {prop.soldAt ? (
                              <Badge variant="destructive" className="uppercase text-[8px] px-1 py-0 tracking-wider">Vendido</Badge>
                            ) : prop.deactivatedAt ? (
                              <Badge variant="secondary" className="uppercase text-[8px] px-1 py-0 tracking-wider bg-orange-500/20 text-orange-400">Desativado</Badge>
                            ) : (
                              <Badge
                                variant={prop.condition === 'Novo' ? 'default' : 'secondary'}
                                className={`uppercase text-[8px] px-1 py-0 tracking-wider ${prop.condition === 'Novo' ? 'bg-primary/20 text-primary border-primary/30 hover:bg-primary/30' : prop.condition === 'Na planta' ? 'bg-amber-400/10 text-amber-400 border-amber-400/20 hover:bg-amber-400/20' : 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20 hover:bg-emerald-400/20'}`}
                              >
                                {prop.condition}
                              </Badge>
                            )}
                            <span className="text-[10px] text-white/40 flex items-center gap-1 ml-1 shrink-0">
                              <Bed className="w-2.5 h-2.5" /> {prop.bedrooms}
                            </span>
                            <span className="text-[10px] text-white/40 flex items-center gap-1 shrink-0">
                              <Maximize className="w-2.5 h-2.5" /> {prop.area}m²
                            </span>
                            {prop.companyName && (
                              <span className="text-[10px] text-white/30 truncate max-w-[80px] shrink-0">
                                • {prop.companyName}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <p className="text-xs font-medium text-white/60">{prop.companyName || '---'}</p>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {prop.soldAt ? (
                        <Badge variant="destructive" className="uppercase text-[10px] tracking-wider mb-1">Vendido</Badge>
                      ) : prop.deactivatedAt ? (
                        <Badge variant="secondary" className="uppercase text-[10px] tracking-wider mb-1 bg-orange-500/20 text-orange-400">Desativado</Badge>
                      ) : (
                        <Badge
                          variant={prop.condition === 'Novo' ? 'default' : 'secondary'}
                          className={`uppercase text-[10px] tracking-wider ${prop.condition === 'Novo' ? 'bg-primary/20 text-primary border-primary/30 hover:bg-primary/30' : prop.condition === 'Na planta' ? 'bg-amber-400/10 text-amber-400 border-amber-400/20 hover:bg-amber-400/20' : 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20 hover:bg-emerald-400/20'}`}
                        >
                          {prop.condition}
                        </Badge>
                      )}
                      <p className="text-[9px] text-white/30 mt-1 uppercase font-bold tracking-tight">{prop.type}</p>
                    </TableCell>

                    <TableCell>
                      <p className="text-sm font-bold text-white">R$ {(prop.price).toLocaleString('pt-BR')}</p>
                      {prop.type === 'Aluguel' && <p className="text-[10px] text-white/30">por mês</p>}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex items-center gap-3 text-white/40">
                        <span className="flex items-center gap-1 text-xs"><Bed className="w-3 h-3" /> {prop.bedrooms}</span>
                        <span className="flex items-center gap-1 text-xs"><Maximize className="w-3 h-3" /> {prop.area}m²</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <Link href={`/admin/property/${prop.id}`} className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'h-8 w-8' })}>
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link href={`/admin/cadastro/${prop.id}`} className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'h-8 w-8' })}>
                          <Edit className="w-4 h-4" />
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-40 text-center text-white/20 italic">
                    Nenhum imóvel encontrado com os filtros atuais.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
