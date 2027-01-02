import { propertyService } from '@/services/propertyService';
import { Bed, Bath, CarFront, Maximize, MapPin, CheckCircle, Calendar, Hash, ArrowLeft, Building, ArrowUpRight, Layers, User } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import BrokerActions from './BrokerActions';
import ShareButton from '@/components/admin/ShareButton';
import { headers } from 'next/headers';
import { getTenantFromHeaders } from '@/lib/tenant';
import { siteUrl } from '@/lib/site/url';
import { propertyPath } from '@/lib/site/format';

const brDate = (d: Date | string) =>
  new Date(d).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });

const brl = (n: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

const chip = 'px-3 py-1 rounded-full border text-xs font-semibold';

export default async function PropertyDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headersList = await headers();
  const tenant = getTenantFromHeaders(headersList);
  const tenantId = tenant?.id || headersList.get('x-tenant-id') || '';
  const property = await propertyService.getPropertyById(id, tenantId);

  if (!property) {
    notFound();
  }

  const isRent = property.type === 'Aluguel';
  const publicUrl = await siteUrl(propertyPath(property));

  return (
    <div className="px-4 py-5 md:p-8 pb-24 md:pb-32 max-w-7xl mx-auto">
      {/* Breadcrumbs / status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 md:mb-8">
        <Link href="/admin" className="inline-flex h-11 md:h-auto items-center gap-2 text-foreground/70 hover:text-foreground transition-colors text-sm self-start">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar para imóveis
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {property.soldAt && <span className={`${chip} bg-red-500/10 text-red-800 dark:text-red-300 border-red-500/25`}>Vendido em {brDate(property.soldAt)}</span>}
          {property.deactivatedAt && <span className={`${chip} bg-orange-500/10 text-orange-800 dark:text-orange-300 border-orange-500/25`}>Desativado em {brDate(property.deactivatedAt)}</span>}
          <span className={`${chip} ${property.condition === 'Novo' ? 'bg-primary/10 text-primary-ink border-primary/25' : property.condition === 'Na planta' ? 'bg-amber-400/10 text-amber-800 dark:text-amber-300 border-amber-400/25' : 'bg-emerald-400/10 text-emerald-800 dark:text-emerald-300 border-emerald-400/25'}`}>
            {property.condition}
          </span>
          <span className={`${chip} bg-foreground/5 border-border text-foreground/70`}>{property.type}</span>
        </div>
      </div>

      {/*
        Below lg the two columns collapse (display: contents) so their blocks can be
        reordered: image, title, price + actions, then the long details.
      */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-8">
        <div className="contents lg:block lg:col-span-8 lg:space-y-8">
          {/* Main Image */}
          <div className="order-1 bg-foreground/[0.02] border border-border rounded-2xl lg:rounded-3xl overflow-hidden aspect-[16/9] relative group">
            {property.image ? (
              <Image
                src={property.image}
                alt={property.title}
                fill
                sizes="(min-width: 1280px) 820px, (min-width: 1024px) 60vw, 100vw"
                loading="eager"
                fetchPriority="high"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-foreground/5 flex flex-col items-center justify-center text-foreground/60">
                <Building className="w-12 h-12 mb-3 text-foreground/30" aria-hidden="true" />
                <span className="text-sm font-medium">Sem foto cadastrada</span>
              </div>
            )}
          </div>

          {/* Title & Stats */}
          <div className="contents lg:block bg-foreground/[0.02] lg:border border-border rounded-3xl lg:p-8">
            <div className="order-2">
              <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2 md:mb-4 tracking-tight text-balance">{property.title}</h1>
              <p className="text-foreground/70 flex items-start gap-2 md:text-lg">
                <MapPin className="w-4 h-4 md:w-5 md:h-5 mt-1 shrink-0" aria-hidden="true" />
                {property.address}
              </p>
            </div>

            <ul className="order-4 grid grid-cols-3 md:grid-cols-5 gap-2 md:gap-4 lg:mt-8">
              {[
                { icon: Bed, label: 'Quartos', value: property.bedrooms },
                { icon: Bath, label: 'Banheiros', value: property.bathrooms },
                { icon: CarFront, label: 'Vagas', value: property.parkingSpots },
                { icon: Maximize, label: 'Área', value: `${property.area}m²` },
                ...(property.floor ? [{ icon: Layers, label: 'Andar', value: `${property.floor}º` }] : []),
              ].map((stat) => (
                <li key={stat.label} className="bg-foreground/5 border border-border rounded-2xl p-3 md:p-4 flex flex-col items-center">
                  <stat.icon className="w-5 h-5 text-primary-ink mb-1.5 md:mb-2" aria-hidden="true" />
                  <span className="text-lg font-bold text-foreground">{stat.value}</span>
                  <span className="text-xs text-foreground/70 font-medium">{stat.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Description */}
          <section className="order-5 bg-foreground/[0.02] border border-border rounded-2xl lg:rounded-3xl p-5 md:p-8">
            <h2 className="text-lg md:text-xl font-bold text-foreground mb-4 md:mb-6">Descrição do imóvel</h2>
            <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap max-w-[70ch]">{property.description}</p>
          </section>

          {/* Highlights */}
          <section className="order-6 bg-foreground/[0.02] border border-border rounded-2xl lg:rounded-3xl p-5 md:p-8">
            <h2 className="text-lg md:text-xl font-bold text-foreground mb-4 md:mb-6">Destaques e comodidades</h2>
            {property.highlights && property.highlights.length > 0 ? (
              <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                {property.highlights.map((item: string, idx: number) => (
                  <li key={idx} className="flex items-center gap-3 bg-foreground/5 p-4 rounded-2xl border border-border">
                    <CheckCircle className="w-4 h-4 text-emerald-800 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    <span className="text-sm text-foreground/80">{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-foreground/70 text-sm">Nenhum destaque cadastrado.</p>
            )}
          </section>
        </div>

        {/* Price & actions: right column on desktop, right after the title on mobile */}
        <aside aria-label="Preço e ações" className="order-3 lg:col-span-4 lg:self-start lg:sticky lg:top-8">
          <div className="bg-foreground/[0.03] border border-border rounded-2xl lg:rounded-3xl p-5 md:p-6 shadow-2xl">
            <p className="text-foreground/70 text-xs font-semibold uppercase tracking-widest mb-1">
              {isRent ? 'Aluguel mensal' : 'Valor de venda'}
            </p>
            <p className="text-3xl md:text-4xl font-black text-foreground tracking-tight tabular-nums">{brl(property.price)}</p>

            {property.condoFee ? (
              <p className="mt-2 text-sm text-foreground/70">
                Condomínio <span className="font-semibold text-foreground tabular-nums">{brl(property.condoFee)}</span>
              </p>
            ) : null}

            <div className="mt-6">
              <BrokerActions
                propertyId={property.id}
                isSold={!!property.soldAt}
                isDeactivated={!!property.deactivatedAt}
                secondary={<ShareButton url={publicUrl} title={property.title} />}
              >
                <div className="pt-6 border-t border-border space-y-4">
                  {property.company && (
                    <div className="bg-foreground/5 p-4 rounded-2xl border border-border">
                      <p className="text-xs text-foreground/70 font-semibold mb-3">Construtora parceira</p>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center overflow-hidden border border-border shrink-0">
                          {property.company.logo ? (
                            <Image src={property.company.logo} alt="" width={40} height={40} className="w-full h-full object-contain p-1" />
                          ) : (
                            <Building className="w-5 h-5 text-foreground/40" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-foreground truncate">{property.company.name}</p>
                          {property.company.website && (
                            <a href={property.company.website} target="_blank" rel="noopener" className="text-xs text-primary-ink hover:underline inline-flex items-center gap-1">
                              Site da construtora <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <dl className="space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-foreground/70 flex items-center gap-2"><Calendar className="w-4 h-4" aria-hidden="true" /> Data de cadastro</dt>
                      <dd className="text-foreground font-medium">{brDate(property.createdAt)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-foreground/70 flex items-center gap-2"><Hash className="w-4 h-4" aria-hidden="true" /> Código interno</dt>
                      <dd className="text-foreground font-mono">{property.id.slice(0, 8).toUpperCase()}</dd>
                    </div>
                    {property.addedByName && (
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-foreground/70 flex items-center gap-2"><User className="w-4 h-4" aria-hidden="true" /> Adicionado por</dt>
                        <dd className="text-foreground font-medium truncate">{property.addedByName}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </BrokerActions>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
