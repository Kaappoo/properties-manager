import { propertyService } from '@/services/propertyService';
import { Bed, Bath, CarFront, Maximize, MapPin, CheckCircle, Calendar, Hash, Building, ArrowUpRight, Layers } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { getTenantFromHeaders } from '@/lib/tenant';

async function getTenanAndId() {
  const headersList = await headers();
  const tenant = getTenantFromHeaders(headersList);
  const tenantId = tenant?.id || headersList.get('x-tenant-id') || '';
  return { tenant, tenantId };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { tenant, tenantId } = await getTenanAndId();
  const brandName = tenant?.name || 'Lumina';
  const property = await propertyService.getPropertyById(id, tenantId);
  if (!property) {
    return {
      title: `Imóvel Não Encontrado | ${brandName}`,
    };
  }
  return {
    title: `${property.title} | ${brandName}`,
    description: property.description.slice(0, 160),
  };
}

export default async function PublicPropertyDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { tenant, tenantId } = await getTenanAndId();
  const brandName = tenant?.name || 'Lumina';
  const brandLogo = tenant?.logoShort || brandName.charAt(0);
  const property = await propertyService.getPropertyById(id, tenantId);

  if (!property) {
    notFound();
  }

  const formattedPrice = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(property.price);

  const shortCode = property.id.slice(0, 8).toUpperCase();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Premium Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white font-bold shadow-[0_0_15px_rgba(246,199,35,0.3)] transition-transform">
              {brandLogo}
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              {brandName}<span className="text-primary">.</span>
            </span>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-[10px] font-bold text-white/50 uppercase tracking-wider">
            Catálogo Exclusivo
          </span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Visuals & Details */}
          <div className="lg:col-span-8 space-y-8">
            {/* Main Image */}
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl overflow-hidden aspect-[16/9] relative group shadow-2xl">
              {property.image ? (
                <Image
                  src={property.image}
                  alt={property.title}
                  fill
                  priority
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-102"
                />
              ) : (
                <div className="w-full h-full bg-white/5 flex flex-col items-center justify-center text-white/20">
                  <Building className="w-16 h-16 mb-3 text-white/10" />
                  <span className="text-sm font-medium uppercase tracking-wider">Sem Imagem Cadastrada</span>
                </div>
              )}
              <div className="absolute top-4 right-4 flex gap-2">
                <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg ${property.condition === 'Novo' ? 'bg-primary text-white' : 'bg-emerald-500 text-white'}`}>
                  {property.condition}
                </span>
                <span className="px-3 py-1.5 rounded-full bg-card/90 border border-white/10 text-[10px] font-bold text-white uppercase tracking-wider shadow-lg">
                  {property.type}
                </span>
              </div>
            </div>

            {/* Title & Location Header */}
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 shadow-xl">
              <span className="text-xs text-primary font-bold uppercase tracking-widest mb-2 block">Imóvel Disponível</span>
              <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-4 tracking-tight leading-tight">{property.title}</h1>
              <p className="text-white/50 flex items-center gap-2 text-base md:text-lg">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                {property.address}
              </p>

              {/* Stats/Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 mt-8 pt-8 border-t border-white/5">
                {[
                  { icon: Bed, label: 'Quartos', value: property.bedrooms },
                  { icon: Bath, label: 'Banheiros', value: property.bathrooms },
                  { icon: CarFront, label: 'Vagas', value: property.parkingSpots },
                  { icon: Maximize, label: 'Área Privativa', value: `${property.area}m²` },
                  ...(property.floor ? [{ icon: Layers, label: 'Andar', value: `${property.floor}º` }] : []),
                ].map((stat, i) => (
                  <div key={i} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                    <stat.icon className="w-5 h-5 text-primary mb-2" />
                    <span className="text-lg font-bold text-white leading-none mb-1">{stat.value}</span>
                    <span className="text-[10px] text-white/30 uppercase font-semibold tracking-wider">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Description Section */}
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 shadow-xl">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1.5 h-6 bg-primary rounded-full" />
                Descrição Completa
              </h2>
              <p className="text-white/70 leading-relaxed whitespace-pre-wrap text-base font-light">
                {property.description}
              </p>
            </div>

            {/* Highlights Section */}
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 shadow-xl">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1.5 h-6 bg-emerald-400 rounded-full" />
                Destaques e Comodidades
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {property.highlights && property.highlights.length > 0 ? (
                  property.highlights.map((item: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-3 bg-white/5 p-4 rounded-2xl border border-white/5">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="text-sm text-white/80 font-medium">{item}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-white/20 italic text-sm col-span-full">Nenhum destaque cadastrado para este imóvel.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Pricing & Contact Actions */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 sticky top-28 shadow-2xl space-y-6">
              <div>
                <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mb-1">Preço de Oportunidade</p>
                <div className="text-4xl font-black text-white tracking-tighter">
                  {formattedPrice}
                </div>
                {property.type === 'Aluguel' && <p className="text-xs text-white/30 mt-1">valor do aluguel mensal</p>}

                {property.condoFee ? (
                  <div className="mt-4 bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center justify-between">
                    <span className="text-white/40 text-xs font-semibold uppercase tracking-wider">Condomínio</span>
                    <span className="text-white font-bold">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(property.condoFee)}
                    </span>
                  </div>
                ) : null}
              </div>



              {/* Company Details */}
              {property.company && (
                <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                  <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mb-3">Construtora do Empreendimento</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-black/40 flex items-center justify-center overflow-hidden border border-white/10 shrink-0">
                      {property.company.logo ? (
                        <Image src={property.company.logo} alt={property.company.name} width={40} height={40} className="w-full h-full object-contain p-1" />
                      ) : (
                        <Building className="w-5 h-5 text-white/20" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white truncate">{property.company.name}</p>
                      {property.company.website && (
                        <a href={property.company.website} target="_blank" rel="noopener noreferrer" className="text-[10px] text-primary hover:underline flex items-center gap-1 mt-0.5">
                          Ver site oficial <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Footer Details */}
              <div className="pt-6 border-t border-white/5 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-white/30 flex items-center gap-2"><Hash className="w-3.5 h-3.5" /> Referência</span>
                  <span className="text-white/60 font-mono font-bold">{shortCode}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/30 flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> Publicado em</span>
                  <span className="text-white/60 font-medium">
                    {property.createdAt ? new Date(property.createdAt).toLocaleDateString('pt-BR') : new Date().toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
