'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { Plus, Save, X, Globe, Star, AlertCircle, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PROPERTY_CONDITIONS, PROPERTY_KINDS, type PropertyCondition, type PropertyKind } from '@/lib/site/constants';
import { GalleryUpload } from './ImageUpload';

/** What the form sends to property.create / property.update */
export type PropertyFormValues = {
  title: string;
  description: string;
  type: 'Venda' | 'Aluguel';
  kind: PropertyKind;
  price: number;
  bedrooms: number;
  bathrooms: number;
  parkingSpots: number;
  area: number;
  floor?: number;
  condoFee?: number;
  address: string;
  city?: string;
  neighborhood?: string;
  image: string;
  images: string[];
  condition: PropertyCondition;
  highlights: string[];
  companyId?: string;
  featured: boolean;
  showOnSite: boolean;
};

export type PropertyFormInitial = {
  title: string;
  description: string;
  type: 'Venda' | 'Aluguel';
  kind?: PropertyKind | null;
  price: number;
  bedrooms: number;
  bathrooms: number;
  parkingSpots: number;
  area: number;
  floor: number | null;
  condoFee: number | null;
  address: string;
  city?: string | null;
  neighborhood?: string | null;
  image: string;
  images?: string[] | null;
  condition: PropertyCondition;
  highlights: string[];
  companyId: string | null;
  featured?: boolean | null;
  showOnSite?: boolean | null;
};

const str = (n: number | null | undefined) => (n === null || n === undefined ? '' : String(n));

/** Money typed the Brazilian way: "890.000" or "1.234,56" -> 890000 / 1234.56 */
const parseMoney = (v: string) => Number(v.replace(/\./g, '').replace(',', '.'));
const moneyStr = (n: number | null | undefined) => (n === null || n === undefined ? '' : String(n).replace('.', ','));
const cleanMoney = (v: string) => v.replace(/[^\d.,]/g, '');
const formatBRL = (v: string) => {
  const n = parseMoney(v);
  if (!v || !Number.isFinite(n)) return null;
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
};
/** Stops the mouse wheel from silently changing a focused number field. */
const blurOnWheel = (e: React.WheelEvent<HTMLInputElement>) => e.currentTarget.blur();

export default function PropertyForm({
  initial,
  submitLabel,
  isPending,
  error,
  onSubmit,
}: {
  initial?: PropertyFormInitial;
  submitLabel: string;
  isPending: boolean;
  /** Shown next to the submit button. */
  error?: string | null;
  onSubmit: (values: PropertyFormValues) => void;
}) {
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;
  const { data: companies = [] } = trpc.company.list.useQuery();

  const [formData, setFormData] = useState({
    title: initial?.title ?? '',
    description: initial?.description ?? '',
    type: initial?.type ?? ('Venda' as 'Venda' | 'Aluguel'),
    kind: initial?.kind ?? ('Apartamento' as PropertyKind),
    price: moneyStr(initial?.price),
    bedrooms: str(initial?.bedrooms),
    bathrooms: str(initial?.bathrooms),
    parkingSpots: str(initial?.parkingSpots),
    area: str(initial?.area),
    floor: str(initial?.floor),
    condoFee: moneyStr(initial?.condoFee),
    address: initial?.address ?? '',
    city: initial?.city ?? '',
    neighborhood: initial?.neighborhood ?? '',
    companyId: initial?.companyId ?? '',
    image: initial?.image ?? '',
    images: initial?.images ?? [],
    condition: initial?.condition ?? ('Novo' as PropertyCondition),
    highlights: initial?.highlights ?? [],
    featured: initial?.featured ?? false,
    showOnSite: initial?.showOnSite ?? true,
  });
  const [dirty, setDirty] = useState(false);
  const set = (patch: Partial<typeof formData>) => {
    setDirty(true);
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  // Unsaved-changes guard (reload, close tab, external link). Off while saving.
  useEffect(() => {
    if (!dirty || isPending) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty, isPending]);

  const pricePreview = useMemo(() => formatBRL(formData.price), [formData.price]);
  const condoPreview = useMemo(() => formatBRL(formData.condoFee), [formData.condoFee]);

  const [newHighlight, setNewHighlight] = useState('');
  const addHighlight = () => {
    if (newHighlight.trim()) {
      set({ highlights: [...formData.highlights, newHighlight.trim()] });
      setNewHighlight('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title: formData.title,
      description: formData.description,
      type: formData.type,
      kind: formData.kind,
      price: parseMoney(formData.price),
      bedrooms: Number(formData.bedrooms),
      bathrooms: Number(formData.bathrooms),
      parkingSpots: Number(formData.parkingSpots),
      area: Number(formData.area),
      floor: formData.floor ? Number(formData.floor) : undefined,
      condoFee: formData.condoFee ? parseMoney(formData.condoFee) : undefined,
      address: formData.address,
      city: formData.city.trim() || undefined,
      neighborhood: formData.neighborhood.trim() || undefined,
      image: formData.image,
      images: formData.images,
      condition: formData.condition,
      highlights: formData.highlights,
      companyId: formData.companyId || undefined,
      featured: formData.featured,
      showOnSite: formData.showOnSite,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Card className="border-white/5 bg-black/40 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-xl font-medium">Fotos</CardTitle>
          <CardDescription>Fotos boas fazem toda a diferença no site e nos anúncios.</CardDescription>
        </CardHeader>
        <CardContent>
          <GalleryUpload
            cover={formData.image}
            images={formData.images}
            onChange={({ cover, images }) => set({ image: cover, images })}
          />
        </CardContent>
      </Card>

      <Card className="border-white/5 bg-black/40 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-xl font-medium">Informações Básicas</CardTitle>
          <CardDescription>Insira os detalhes principais do imóvel.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="title">Título do Imóvel</Label>
              <Input
                id="title"
                required
                value={formData.title}
                onChange={(e) => set({ title: e.target.value })}
                placeholder="Ex: Cobertura Duplex no Itaim"
              />
            </div>

            <div className="space-y-2">
              <Label id={fid('kind-label')} htmlFor={fid('kind')}>Tipo de imóvel</Label>
              <Select value={formData.kind} onValueChange={(value) => set({ kind: value as PropertyKind })}>
                <SelectTrigger id={fid('kind')} aria-labelledby={`${fid('kind-label')} ${fid('kind')}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_KINDS.map((k) => (
                    <SelectItem key={k} value={k}>
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label id={fid('company-label')} htmlFor={fid('company')}>Construtora (opcional)</Label>
              <div className="flex gap-2">
                <Select value={formData.companyId || null} onValueChange={(value) => set({ companyId: value ?? '' })}>
                  <SelectTrigger id={fid('company')} aria-labelledby={`${fid('company-label')} ${fid('company')}`} className="flex-1">
                    <SelectValue placeholder="Nenhuma">
                      {formData.companyId ? companies.find((c) => c.id === formData.companyId)?.name : null}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {companies.map((company) => (
                      <SelectItem key={company.id} value={company.id}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formData.companyId && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Remover construtora"
                    onClick={() => set({ companyId: '' })}
                    className="shrink-0 border-white/5 bg-black/40 hover:bg-white/10"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label id={fid('type-label')} htmlFor={fid('type')}>Negócio</Label>
              <Select value={formData.type} onValueChange={(value) => set({ type: value as 'Venda' | 'Aluguel' })}>
                <SelectTrigger id={fid('type')} aria-labelledby={`${fid('type-label')} ${fid('type')}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Venda">Venda</SelectItem>
                  <SelectItem value="Aluguel">Aluguel</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label id={fid('condition-label')} htmlFor={fid('condition')}>Estado do imóvel</Label>
              <Select value={formData.condition} onValueChange={(value) => set({ condition: value as PropertyCondition })}>
                <SelectTrigger id={fid('condition')} aria-labelledby={`${fid('condition-label')} ${fid('condition')}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_CONDITIONS.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">{formData.type === 'Aluguel' ? 'Aluguel mensal (R$)' : 'Valor de venda (R$)'}</Label>
              <Input
                id="price"
                required
                value={formData.price}
                onChange={(e) => set({ price: cleanMoney(e.target.value) })}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                aria-describedby="price-preview"
                placeholder="Ex: 890000"
              />
              <p id="price-preview" className="text-sm text-white/70 tabular-nums min-h-5" aria-live="polite">
                {pricePreview ?? '\u00a0'}
              </p>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="address">Endereço Completo</Label>
              <Input
                id="address"
                required
                value={formData.address}
                onChange={(e) => set({ address: e.target.value })}
                placeholder="Av. Faria Lima, 1000 - Itaim Bibi, São Paulo"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="neighborhood">Bairro</Label>
              <Input
                id="neighborhood"
                value={formData.neighborhood}
                onChange={(e) => set({ neighborhood: e.target.value })}
                placeholder="Ex: Itaim Bibi"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">Cidade</Label>
              <Input id="city" value={formData.city} onChange={(e) => set({ city: e.target.value })} placeholder="Ex: São Paulo" />
            </div>
            <p className="md:col-span-2 -mt-3 text-xs text-white/70">
              Bairro e cidade aparecem nos filtros do site e ajudam o Google a mostrar o imóvel para quem busca na região. Escreva
              sempre do mesmo jeito (ex: &quot;São Paulo&quot;).
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-white/5 bg-black/40 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-xl font-medium">Características</CardTitle>
          <CardDescription>Detalhes técnicos do imóvel.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {(
              [
                ['bedrooms', 'Quartos', true, ''],
                ['bathrooms', 'Banheiros', true, ''],
                ['parkingSpots', 'Vagas', true, ''],
                ['area', 'Área (m²)', true, ''],
                ['floor', 'Andar (se apto)', false, 'Ex: 5'],
              ] as const
            ).map(([key, label, required, placeholder]) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={key}>{label}</Label>
                <Input
                  id={key}
                  required={required}
                  value={formData[key]}
                  onChange={(e) => set({ [key]: e.target.value })}
                  onWheel={blurOnWheel}
                  type="number"
                  inputMode={key === 'area' ? 'decimal' : 'numeric'}
                  min={0}
                  step={key === 'area' ? 'any' : 1}
                  placeholder={placeholder}
                />
              </div>
            ))}
            <div className="space-y-2 col-span-2">
              <Label htmlFor="condoFee">Condomínio (R$)</Label>
              <Input
                id="condoFee"
                value={formData.condoFee}
                onChange={(e) => set({ condoFee: cleanMoney(e.target.value) })}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                aria-describedby="condo-preview"
                placeholder="Ex: 1500"
              />
              <p id="condo-preview" className="text-sm text-white/70 tabular-nums min-h-5" aria-live="polite">
                {condoPreview ?? '\u00a0'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-white/5 bg-black/40 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-xl font-medium">Detalhes Adicionais</CardTitle>
          <CardDescription>Descrição e destaques do imóvel.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="description">Descrição Geral</Label>
            <Textarea
              id="description"
              required
              value={formData.description}
              onChange={(e) => set({ description: e.target.value })}
              rows={5}
              placeholder="Detalhe os principais diferenciais do imóvel..."
              className="resize-none"
            />
          </div>

          <div className="space-y-4">
            <Label htmlFor="new-highlight">Destaques e comodidades</Label>
            <div className="flex gap-2">
              <Input
                id="new-highlight"
                value={newHighlight}
                onChange={(e) => setNewHighlight(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addHighlight();
                  }
                }}
                placeholder="Ex: Piscina Aquecida"
                className="flex-1"
              />
              <Button type="button" variant="secondary" size="icon" onClick={addHighlight} aria-label="Adicionar destaque">
                <Plus className="w-5 h-5 text-primary" aria-hidden="true" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {formData.highlights.map((highlight, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 bg-primary/10 border border-primary/20 text-primary pl-3 pr-1 py-0.5 rounded-full text-sm"
                >
                  {highlight}
                  <button
                    type="button"
                    aria-label={`Remover destaque: ${highlight}`}
                    onClick={() => set({ highlights: formData.highlights.filter((_, i) => i !== index) })}
                    className="flex h-10 w-10 md:h-7 md:w-7 items-center justify-center rounded-full hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </span>
              ))}
              {formData.highlights.length === 0 && <p className="text-sm text-white/70">Nenhum destaque adicionado ainda.</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-white/5 bg-black/40 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-xl font-medium">No Site</CardTitle>
          <CardDescription>Como este imóvel aparece no site da empresa.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <label className="flex items-start justify-between gap-4 cursor-pointer">
            <span className="flex gap-3">
              <Globe className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <span>
                <span className="block text-sm font-medium text-white">Mostrar no site</span>
                <span className="block text-xs text-white/70">
                  Desligado: o imóvel não aparece nas listagens, mas links enviados a clientes continuam funcionando.
                </span>
              </span>
            </span>
            <Switch checked={formData.showOnSite} onCheckedChange={(v) => set({ showOnSite: v })} />
          </label>
          <label className="flex items-start justify-between gap-4 cursor-pointer">
            <span className="flex gap-3">
              <Star className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <span>
                <span className="block text-sm font-medium text-white">Destaque</span>
                <span className="block text-xs text-white/70">Aparece na seção &quot;Imóveis em destaque&quot; da página inicial.</span>
              </span>
            </span>
            <Switch checked={formData.featured} onCheckedChange={(v) => set({ featured: v })} />
          </label>
        </CardContent>
      </Card>

      <div className="pt-2 space-y-4">
        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="w-full shadow-[0_0_20px_rgba(246,199,35,0.3)] hover:shadow-[0_0_30px_rgba(246,199,35,0.5)]"
        >
          {isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              Salvando…
            </>
          ) : (
            <>
              <Save className="w-5 h-5" aria-hidden="true" />
              {submitLabel}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
