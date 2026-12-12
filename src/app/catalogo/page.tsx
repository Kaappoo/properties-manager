'use client';

import { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc/client';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Search, 
  SlidersHorizontal, 
  X, 
  Building2, 
  LayoutDashboard, 
  LogIn, 
  Sparkles,
  Bed,
  Bath,
  CarFront,
  Maximize,
  MapPin,
  ChevronDown
} from 'lucide-react';
import PropertyCard from '@/components/PropertyCard/PropertyCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTenant } from '@/lib/tenant-context';

export default function PublicCataloguePage() {
  const { data: session } = useSession();
  const { data: properties = [], isLoading } = trpc.property.listPublic.useQuery();
  const tenant = useTenant();
  const brandName = tenant?.name || 'Lumina';
  const brandLogo = tenant?.logoShort || brandName.charAt(0);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'Todos' | 'Venda' | 'Aluguel'>('Todos');
  const [conditionFilter, setConditionFilter] = useState<'Todos' | 'Novo' | 'Seminovo'>('Todos');
  const [bedroomsFilter, setBedroomsFilter] = useState<string>('Todos');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [minArea, setMinArea] = useState<string>('');
  const [maxArea, setMaxArea] = useState<string>('');
  const [showSold, setShowSold] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState<boolean>(false);

  // Filter logic
  const filteredProperties = useMemo(() => {
    return properties.filter(prop => {
      // Exclude sold properties if "showSold" is false
      if (!showSold && prop.soldAt) return false;

      // Text search: matches title, address, or description
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = prop.title.toLowerCase().includes(query);
        const matchesAddress = prop.address.toLowerCase().includes(query);
        const matchesDesc = prop.description.toLowerCase().includes(query);
        if (!matchesTitle && !matchesAddress && !matchesDesc) return false;
      }

      // Type filter
      if (typeFilter !== 'Todos' && prop.type !== typeFilter) return false;

      // Condition filter
      if (conditionFilter !== 'Todos' && prop.condition !== conditionFilter) return false;

      // Bedrooms filter
      if (bedroomsFilter !== 'Todos') {
        const count = parseInt(bedroomsFilter, 10);
        if (bedroomsFilter.endsWith('+')) {
          if (prop.bedrooms < count) return false;
        } else {
          if (prop.bedrooms !== count) return false;
        }
      }

      // Price filters
      if (minPrice && prop.price < parseFloat(minPrice)) return false;
      if (maxPrice && prop.price > parseFloat(maxPrice)) return false;

      // Area filters
      if (minArea && prop.area < parseFloat(minArea)) return false;
      if (maxArea && prop.area > parseFloat(maxArea)) return false;

      return true;
    });
  }, [properties, searchQuery, typeFilter, conditionFilter, bedroomsFilter, minPrice, maxPrice, minArea, maxArea, showSold]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('Todos');
    setConditionFilter('Todos');
    setBedroomsFilter('Todos');
    setMinPrice('');
    setMaxPrice('');
    setMinArea('');
    setMaxArea('');
    setShowSold(false);
  };

  const isAnyFilterActive = searchQuery || typeFilter !== 'Todos' || conditionFilter !== 'Todos' || bedroomsFilter !== 'Todos' || minPrice || maxPrice || minArea || maxArea || showSold;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Premium Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/catalogo" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white font-bold shadow-[0_0_15px_rgba(246,199,35,0.3)] transition-transform group-hover:scale-105 duration-300">
              {brandLogo}
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              {brandName}<span className="text-primary">.</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-[10px] font-bold text-white/50 uppercase tracking-wider">
              Catálogo de Clientes
            </span>

            {session?.user ? (
              <Link href="/">
                <Button variant="outline" size="sm" className="h-9 border-white/10 hover:bg-white/5 text-white/80 gap-2 text-xs">
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Painel Interno
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button variant="outline" size="sm" className="h-9 border-white/10 hover:bg-white/5 text-white/80 gap-2 text-xs">
                  <LogIn className="w-3.5 h-3.5" />
                  Área do Corretor
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Header Section */}
      <section className="relative overflow-hidden py-16 md:py-24 border-b border-white/5 bg-gradient-to-b from-white/[0.01] to-transparent">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto px-6 text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3 h-3 animate-pulse" /> Empreendimentos Exclusivos
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-none">
            Encontre o Imóvel <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-amber-500">
              dos Seus Sonhos
            </span>
          </h1>
          <p className="text-white/50 text-base md:text-lg max-w-xl mx-auto font-light leading-relaxed">
            Explore nossa curadoria de imóveis premium. Filtre por localização, preço, tamanho e encontre a opção perfeita para você.
          </p>
        </div>
      </section>

      {/* Main Search & Catalog Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 md:py-16 space-y-8">
        
        {/* Search & Main Filter Buttons */}
        <div className="glass-card p-6 border border-white/5 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
              <Input
                placeholder="Busque por título, endereço ou palavras-chave..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-12 h-12 bg-white/5 border-white/5 focus:border-primary/50 text-white rounded-xl placeholder:text-white/20"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex gap-3 shrink-0">
              <Button
                variant={showFilters ? "default" : "outline"}
                onClick={() => setShowFilters(!showFilters)}
                className={`h-12 px-5 rounded-xl border-white/10 gap-2 text-sm ${showFilters ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filtros
                {isAnyFilterActive && (
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                )}
              </Button>

              {isAnyFilterActive && (
                <Button
                  variant="ghost"
                  onClick={handleResetFilters}
                  className="h-12 px-4 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/10 text-sm"
                >
                  Limpar
                </Button>
              )}
            </div>
          </div>

          {/* Advanced Filters Expandable Panel */}
          {showFilters && (
            <div className="pt-6 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-top-4 duration-300">
              {/* Type Filter */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">Tipo de Transação</label>
                <div className="grid grid-cols-3 bg-white/5 p-1 rounded-xl border border-white/5">
                  {(['Todos', 'Venda', 'Aluguel'] as const).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setTypeFilter(type)}
                      className={`h-8 rounded-lg text-xs font-medium transition-all ${typeFilter === type ? 'bg-primary text-primary-foreground shadow-sm' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Condition Filter */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">Estado do Imóvel</label>
                <div className="grid grid-cols-3 bg-white/5 p-1 rounded-xl border border-white/5">
                  {(['Todos', 'Novo', 'Seminovo'] as const).map(cond => (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => setConditionFilter(cond)}
                      className={`h-8 rounded-lg text-xs font-medium transition-all ${conditionFilter === cond ? 'bg-primary text-primary-foreground shadow-sm' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                    >
                      {cond}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bedrooms Filter */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">Quartos</label>
                <Select value={bedroomsFilter} onValueChange={(val) => setBedroomsFilter(val ?? 'Todos')}>
                  <SelectTrigger className="h-10 bg-white/5 border-white/5 text-white/80 rounded-xl">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent className="bg-neutral-900 border-white/5 text-white/80">
                    <SelectItem value="Todos">Todos</SelectItem>
                    <SelectItem value="1">1 Quarto</SelectItem>
                    <SelectItem value="2">2 Quartos</SelectItem>
                    <SelectItem value="3">3 Quartos</SelectItem>
                    <SelectItem value="4+">4+ Quartos</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Toggle Show Sold */}
              <div className="space-y-2 flex flex-col justify-center">
                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">Opções de Exibição</label>
                <button
                  type="button"
                  onClick={() => setShowSold(!showSold)}
                  className={`flex items-center justify-between w-full h-10 px-4 rounded-xl border transition-all text-xs font-medium ${
                    showSold 
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                      : 'bg-white/5 border-white/5 text-white/50 hover:bg-white/10'
                  }`}
                >
                  <span>Mostrar Vendidos</span>
                  <div className={`w-3.5 h-3.5 rounded-full border border-current flex items-center justify-center ${showSold ? 'bg-amber-400 border-amber-400' : ''}`}>
                    {showSold && <div className="w-1.5 h-1.5 rounded-full bg-neutral-900" />}
                  </div>
                </button>
              </div>

              {/* Price Range */}
              <div className="space-y-2 lg:col-span-2">
                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">Faixa de Preço (R$)</label>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    placeholder="Mínimo"
                    value={minPrice}
                    onChange={e => setMinPrice(e.target.value)}
                    className="h-10 bg-white/5 border-white/5 text-white rounded-xl placeholder:text-white/20 text-xs"
                  />
                  <span className="text-white/20 text-xs">até</span>
                  <Input
                    type="number"
                    placeholder="Máximo"
                    value={maxPrice}
                    onChange={e => setMaxPrice(e.target.value)}
                    className="h-10 bg-white/5 border-white/5 text-white rounded-xl placeholder:text-white/20 text-xs"
                  />
                </div>
              </div>

              {/* Area Range */}
              <div className="space-y-2 lg:col-span-2">
                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">Área Privativa (m²)</label>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    placeholder="Mínimo"
                    value={minArea}
                    onChange={e => setMinArea(e.target.value)}
                    className="h-10 bg-white/5 border-white/5 text-white rounded-xl placeholder:text-white/20 text-xs"
                  />
                  <span className="text-white/20 text-xs">até</span>
                  <Input
                    type="number"
                    placeholder="Máximo"
                    value={maxArea}
                    onChange={e => setMaxArea(e.target.value)}
                    className="h-10 bg-white/5 border-white/5 text-white rounded-xl placeholder:text-white/20 text-xs"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between text-xs text-white/40">
          <div>
            Mostrando <span className="font-bold text-white/70">{filteredProperties.length}</span> imóveis
          </div>
          {isAnyFilterActive && (
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span>Filtros aplicados</span>
            </div>
          )}
        </div>

        {/* Property Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {[1, 2, 4, 5].map(i => (
              <div key={i} className="glass-card overflow-hidden h-auto md:h-48 border border-white/5 animate-pulse flex flex-col md:flex-row">
                <div className="w-full md:w-64 h-48 md:h-full bg-white/5 shrink-0" />
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="h-5 bg-white/10 rounded w-2/3" />
                    <div className="h-3 bg-white/5 rounded w-1/2" />
                  </div>
                  <div className="h-6 bg-white/10 rounded w-1/4" />
                  <div className="flex gap-4 pt-4 border-t border-white/5">
                    <div className="h-4 bg-white/5 rounded w-16" />
                    <div className="h-4 bg-white/5 rounded w-16" />
                    <div className="h-4 bg-white/5 rounded w-16" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {filteredProperties.map(prop => (
              <PropertyCard key={prop.id} property={prop} isPublic={true} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-24 bg-white/[0.01] border border-dashed border-white/5 rounded-3xl space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto text-white/20">
              <Building2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">Nenhum Imóvel Encontrado</h3>
              <p className="text-white/40 text-sm max-w-sm mx-auto leading-relaxed">
                Não encontramos correspondências com as configurações atuais. Experimente limpar ou reajustar seus filtros.
              </p>
            </div>
            {isAnyFilterActive && (
              <Button onClick={handleResetFilters} variant="outline" className="border-white/10 hover:bg-white/5 rounded-xl text-xs">
                Limpar Todos os Filtros
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
