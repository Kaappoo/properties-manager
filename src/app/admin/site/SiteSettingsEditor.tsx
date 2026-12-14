'use client';

import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type ReactElement } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Globe,
  Loader2,
  MessageCircle,
  Palette,
  Plus,
  Save,
  Search,
  Trash2,
  Building2,
  LayoutList,
  SlidersHorizontal,
  AlertCircle,
} from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import {
  FONT_OPTIONS,
  RADIUS_OPTIONS,
  SECTION_TYPES,
  THEME_PRESETS,
  siteSettingsSchema,
  type SiteSection,
  type SiteSettings,
  type ThemePresetId,
} from '@/lib/site/settings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs';
import { SingleImageUpload } from '@/components/admin/ImageUpload';
import NoWhatsappBanner from '@/components/admin/NoWhatsappBanner';

const newId = () => Math.random().toString(36).slice(2, 10);

function Field({
  label,
  hint,
  error,
  children,
  className = '',
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  const descId = `${id}-desc`;
  const described = error || hint ? descId : undefined;
  // A lone Input/Textarea gets the label via htmlFor; anything else (pickers,
  // uploads) is announced as a group named by the label.
  const single = isValidElement(children) && (children.type === Input || children.type === Textarea);
  const control = single
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        id,
        'aria-describedby': described,
        'aria-invalid': error ? true : undefined,
      })
    : children;
  return (
    <div
      className={`space-y-2 ${className}`}
      role={single ? undefined : 'group'}
      aria-labelledby={single ? undefined : labelId}
      aria-describedby={single ? undefined : described}
    >
      <Label id={labelId} htmlFor={single ? id : undefined}>
        {label}
      </Label>
      {control}
      {error ? (
        <p id={descId} className="text-xs text-red-800 dark:text-red-300">
          {error}
        </p>
      ) : hint ? (
        <p id={descId} className="text-xs text-foreground/70">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
      <span>
        <span className="block text-sm font-medium text-foreground">{label}</span>
        {hint && <span className="block text-xs text-foreground/70">{hint}</span>}
      </span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

const cardCls = 'border-border bg-card';
/** Below md the tabs wrap into a 3-column grid of buttons, so all six stay visible. */
const tabCls =
  'h-auto min-h-11 flex-col justify-center gap-1 rounded-lg border border-border px-1 py-2 text-xs text-foreground/70 whitespace-normal text-center leading-tight data-[active]:border-primary/40 data-[active]:bg-primary/15 data-[active]:text-primary-ink ' +
  'md:h-11 md:flex-row md:gap-2 md:rounded-none md:border-0 md:px-3 md:py-0 md:text-sm md:whitespace-nowrap md:data-[active]:bg-transparent md:data-[active]:text-foreground';

type TabId = 'empresa' | 'aparencia' | 'inicio' | 'imoveis' | 'whatsapp' | 'seo';
const TAB_IDS: TabId[] = ['empresa', 'aparencia', 'inicio', 'imoveis', 'whatsapp', 'seo'];
/** Which tab holds the field at this validation path. */
const tabForPath = (path: string): TabId => {
  const root = path.split('.')[0];
  if (root === 'company') return 'empresa';
  if (root === 'theme') return 'aparencia';
  if (root === 'sections' || root === 'testimonials') return 'inicio';
  if (root === 'listing' || root === 'navigation') return 'imoveis';
  if (root === 'whatsapp') return 'whatsapp';
  return 'seo';
};

export default function SiteSettingsEditor({ initial }: { initial: SiteSettings }) {
  const [s, setS] = useState<SiteSettings>(initial);
  const [baseline, setBaseline] = useState<SiteSettings>(initial);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>('empresa');
  const tabsRef = useRef<HTMLDivElement>(null);
  const utils = trpc.useUtils();

  const dirty = JSON.stringify(s) !== JSON.stringify(baseline);

  const save = trpc.site.updateSettings.useMutation({
    onSuccess: (data) => {
      utils.site.getSettings.setData(undefined, data);
      setBaseline(data);
      setS(data);
      setFormError(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
    onError: (e) => {
      console.error('Erro ao salvar configurações:', e);
      setFormError('Não foi possível salvar. Verifique a conexão e tente de novo.');
    },
  });

  // Unsaved-changes guard (reload, close tab, "Abrir o site"). Off while saving.
  useEffect(() => {
    if (!dirty || save.isPending) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty, save.isPending]);

  // Deep link from other admin pages, e.g. /admin/site#whatsapp
  useEffect(() => {
    const fromHash = window.location.hash.slice(1) as TabId;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL
    if (TAB_IDS.includes(fromHash)) setTab(fromHash);
  }, []);

  const goToTab = (id: TabId) => {
    setTab(id);
    requestAnimationFrame(() => tabsRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };

  const update = <K extends keyof SiteSettings>(key: K, patch: Partial<SiteSettings[K]>) =>
    setS((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));

  const updateSection = (id: string, patch: Partial<SiteSection>) =>
    setS((prev) => ({ ...prev, sections: prev.sections.map((sec) => (sec.id === id ? { ...sec, ...patch } : sec)) }));

  const moveSection = (index: number, delta: number) =>
    setS((prev) => {
      const next = [...prev.sections];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, sections: next };
    });

  const err = (path: string) => errors[path];

  const handleSave = () => {
    const parsed = siteSettingsSchema.safeParse(s);
    if (!parsed.success) {
      const map: Record<string, string> = {};
      for (const issue of parsed.error.issues) map[issue.path.join('.')] = issue.message;
      setErrors(map);
      const firstTab = TAB_IDS.find((t) => Object.keys(map).some((path) => tabForPath(path) === t)) ?? 'empresa';
      const n = Object.keys(map).length;
      setFormError(`${n === 1 ? 'Um campo precisa' : `${n} campos precisam`} de correção (marcados em vermelho).`);
      goToTab(firstTab);
      return;
    }
    setErrors({});
    setFormError(null);
    save.mutate(parsed.data);
  };

  return (
    <div className="px-4 py-6 md:p-8 pb-32 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Configurar site</h1>
          <p className="text-foreground/70 text-sm mt-1">Tudo o que aparece no site da empresa. As mudanças entram no ar ao salvar.</p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 md:h-auto items-center gap-2 text-sm text-primary-ink hover:underline self-start sm:self-auto"
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" /> Abrir o site
        </a>
      </div>

      {tab !== 'whatsapp' && (
        <div className="mb-6 empty:hidden">
          <NoWhatsappBanner contactsCount={s.whatsapp.contacts.length} onGoToWhatsapp={() => goToTab('whatsapp')} />
        </div>
      )}

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} ref={tabsRef} className="scroll-mt-4">
        <TabsList className="grid grid-cols-3 gap-1 border-b-0 md:flex md:border-b [&>[data-slot=tabs-indicator]]:hidden md:[&>[data-slot=tabs-indicator]]:block">
          <TabsTab value="empresa" className={tabCls}><Building2 className="w-4 h-4" aria-hidden="true" /> Empresa</TabsTab>
          <TabsTab value="aparencia" className={tabCls}><Palette className="w-4 h-4" aria-hidden="true" /> Aparência</TabsTab>
          <TabsTab value="inicio" className={tabCls}><LayoutList className="w-4 h-4" aria-hidden="true" /> Página inicial</TabsTab>
          <TabsTab value="imoveis" className={tabCls}><SlidersHorizontal className="w-4 h-4" aria-hidden="true" /> Exibição</TabsTab>
          <TabsTab value="whatsapp" className={tabCls}><MessageCircle className="w-4 h-4" aria-hidden="true" /> WhatsApp</TabsTab>
          <TabsTab value="seo" className={tabCls}><Search className="w-4 h-4" aria-hidden="true" /> Google</TabsTab>
        </TabsList>

        {/* EMPRESA */}
        <TabsPanel value="empresa" className="space-y-6">
          <Card className={cardCls}>
            <CardHeader>
              <CardTitle>Dados da empresa</CardTitle>
              <CardDescription>Aparecem no topo, no rodapé e na página de contato.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Field label="Nome da empresa" error={err('company.name')}>
                <Input value={s.company.name} onChange={(e) => update('company', { name: e.target.value })} />
              </Field>
              <Field label="Sigla (usada quando não há logo)" hint="Até 6 letras, ex: P&A" error={err('company.shortName')}>
                <Input maxLength={6} value={s.company.shortName} onChange={(e) => update('company', { shortName: e.target.value })} />
              </Field>
              <Field label="Frase de apresentação" className="md:col-span-2" error={err('company.tagline')}>
                <Input value={s.company.tagline} onChange={(e) => update('company', { tagline: e.target.value })} />
              </Field>
              <Field label="Descrição curta (rodapé)" className="md:col-span-2" error={err('company.description')}>
                <Textarea rows={3} value={s.company.description} onChange={(e) => update('company', { description: e.target.value })} />
              </Field>
              <Field label="Logo" hint="De preferência PNG com fundo transparente." className="md:col-span-2">
                <SingleImageUpload value={s.company.logoUrl} onChange={(url) => update('company', { logoUrl: url })} label="Enviar logo" aspect="aspect-[3/1]" />
              </Field>
              <Field label="CRECI" error={err('company.creci')}>
                <Input value={s.company.creci} onChange={(e) => update('company', { creci: e.target.value })} placeholder="Ex: 12345-J" />
              </Field>
              <Field label="Horário de atendimento" error={err('company.businessHours')}>
                <Input value={s.company.businessHours} onChange={(e) => update('company', { businessHours: e.target.value })} />
              </Field>
              <Field label="E-mail" error={err('company.email')}>
                <Input type="email" value={s.company.email} onChange={(e) => update('company', { email: e.target.value })} />
              </Field>
              <Field label="Telefone fixo" error={err('company.phone')}>
                <Input value={s.company.phone} onChange={(e) => update('company', { phone: e.target.value })} placeholder="(11) 3333-3333" />
              </Field>
              <Field label="Endereço" className="md:col-span-2" error={err('company.address')}>
                <Input value={s.company.address} onChange={(e) => update('company', { address: e.target.value })} />
              </Field>
              <Field label="Cidade" error={err('company.city')}>
                <Input value={s.company.city} onChange={(e) => update('company', { city: e.target.value })} />
              </Field>
              <Field label="Estado (UF)" error={err('company.state')}>
                <Input maxLength={2} value={s.company.state} onChange={(e) => update('company', { state: e.target.value.toUpperCase() })} placeholder="SP" />
              </Field>
              <Field label="Instagram (link)" error={err('company.instagram')}>
                <Input value={s.company.instagram} onChange={(e) => update('company', { instagram: e.target.value })} placeholder="https://instagram.com/..." />
              </Field>
              <Field label="Facebook (link)" error={err('company.facebook')}>
                <Input value={s.company.facebook} onChange={(e) => update('company', { facebook: e.target.value })} placeholder="https://facebook.com/..." />
              </Field>
              <Field label="Link do Google Maps" className="md:col-span-2" hint="Abra o endereço no Google Maps, toque em Compartilhar e cole o link aqui." error={err('company.mapsUrl')}>
                <Input value={s.company.mapsUrl} onChange={(e) => update('company', { mapsUrl: e.target.value })} />
              </Field>
            </CardContent>
          </Card>
        </TabsPanel>

        {/* APARÊNCIA */}
        <TabsPanel value="aparencia" className="space-y-6">
          <Card className={cardCls}>
            <CardHeader>
              <CardTitle>Tema de cores</CardTitle>
              <CardDescription>Escolha um tema pronto. Se quiser, troque só a cor principal.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((id) => {
                  const p = THEME_PRESETS[id];
                  const active = s.theme.preset === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => update('theme', { preset: id })}
                      className={`rounded-xl border p-2 text-left transition-all ${active ? 'border-primary ring-2 ring-primary/40' : 'border-border hover:border-foreground/30'}`}
                    >
                      <div className="rounded-lg overflow-hidden border border-black/10" style={{ background: p.background }}>
                        <div className="h-3" style={{ background: p.card }} />
                        <div className="p-2 space-y-1.5">
                          <div className="h-2 w-3/4 rounded" style={{ background: p.foreground, opacity: 0.8 }} />
                          <div className="h-2 w-1/2 rounded" style={{ background: p.mutedForeground }} />
                          <div className="h-4 w-1/2 rounded mt-2" style={{ background: p.primary }} />
                        </div>
                      </div>
                      <span className="mt-2 flex items-center gap-1 text-xs font-medium text-foreground">
                        {active && <Check className="w-3 h-3 text-primary-ink" />} {p.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <Field label="Cor principal (opcional)" hint="Botões, preços e destaques. Deixe em branco para usar a cor do tema." error={err('theme.primaryColor')}>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    aria-label="Cor principal"
                    value={s.theme.primaryColor || THEME_PRESETS[s.theme.preset].primary}
                    onChange={(e) => update('theme', { primaryColor: e.target.value })}
                    className="h-10 w-14 rounded-md border border-border bg-transparent cursor-pointer"
                  />
                  <Input aria-label="Código da cor principal (hex)" className="max-w-[140px]" value={s.theme.primaryColor} onChange={(e) => update('theme', { primaryColor: e.target.value })} placeholder={THEME_PRESETS[s.theme.preset].primary} />
                  {s.theme.primaryColor && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => update('theme', { primaryColor: '' })}>
                      Usar cor do tema
                    </Button>
                  )}
                </div>
              </Field>
            </CardContent>
          </Card>
          <Card className={cardCls}>
            <CardHeader>
              <CardTitle>Estilo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Field label="Fonte dos títulos">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(Object.keys(FONT_OPTIONS) as (keyof typeof FONT_OPTIONS)[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => update('theme', { font: id })}
                      className={`rounded-xl border p-4 text-left ${s.theme.font === id ? 'border-primary ring-2 ring-primary/40' : 'border-border hover:border-foreground/30'}`}
                    >
                      <span
                        className="block text-xl text-foreground"
                        style={{ fontFamily: id === 'elegante' ? 'var(--font-playfair)' : id === 'classica' ? 'var(--font-lora)' : 'var(--font-outfit)' }}
                      >
                        {FONT_OPTIONS[id].label}
                      </span>
                      <span className="text-xs text-foreground/70">{FONT_OPTIONS[id].description}</span>
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Cantos">
                <div className="flex flex-wrap gap-3">
                  {(Object.keys(RADIUS_OPTIONS) as (keyof typeof RADIUS_OPTIONS)[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => update('theme', { radius: id })}
                      className={`px-4 py-2 border text-sm text-foreground ${s.theme.radius === id ? 'border-primary ring-2 ring-primary/40' : 'border-border hover:border-foreground/30'}`}
                      style={{ borderRadius: RADIUS_OPTIONS[id].value }}
                    >
                      {RADIUS_OPTIONS[id].label}
                    </button>
                  ))}
                </div>
              </Field>
            </CardContent>
          </Card>
        </TabsPanel>

        {/* PÁGINA INICIAL */}
        <TabsPanel value="inicio" className="space-y-4">
          <p className="text-sm text-foreground/70">
            Ligue ou desligue as seções e use as setas para mudar a ordem em que aparecem na página inicial.
          </p>
          {s.sections.map((sec, i) => (
            <Card key={sec.id} className={`${cardCls} ${sec.enabled ? '' : 'opacity-60'}`}>
              <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex flex-col">
                    <button type="button" onClick={() => moveSection(i, -1)} disabled={i === 0} className="flex h-11 w-11 md:h-7 md:w-7 items-center justify-center rounded text-foreground/70 hover:text-foreground disabled:opacity-30" aria-label={`Subir seção ${SECTION_TYPES[sec.type].label}`}>
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => moveSection(i, 1)} disabled={i === s.sections.length - 1} className="flex h-11 w-11 md:h-7 md:w-7 items-center justify-center rounded text-foreground/70 hover:text-foreground disabled:opacity-30" aria-label={`Descer seção ${SECTION_TYPES[sec.type].label}`}>
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-base">{SECTION_TYPES[sec.type].label}</CardTitle>
                    <CardDescription className="text-xs">{SECTION_TYPES[sec.type].description}</CardDescription>
                  </div>
                </div>
                <Switch checked={sec.enabled} onCheckedChange={(v) => updateSection(sec.id, { enabled: v })} aria-label={`Mostrar seção ${SECTION_TYPES[sec.type].label}`} />
              </CardHeader>
              {sec.enabled && (
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Título" error={err(`sections.${i}.title`)}>
                    <Input value={sec.title} onChange={(e) => updateSection(sec.id, { title: e.target.value })} />
                  </Field>
                  <Field label="Subtítulo" error={err(`sections.${i}.subtitle`)}>
                    <Input value={sec.subtitle} onChange={(e) => updateSection(sec.id, { subtitle: e.target.value })} />
                  </Field>
                  {(sec.type === 'featured' || sec.type === 'latest') && (
                    <Field label="Quantidade de imóveis" error={err(`sections.${i}.limit`)}>
                      <Input
                        type="number"
                        min={1}
                        max={24}
                        value={sec.limit}
                        onChange={(e) => updateSection(sec.id, { limit: Math.max(1, Math.min(24, Number(e.target.value) || 1)) })}
                      />
                    </Field>
                  )}
                  {sec.type === 'about' && (
                    <Field label="Texto" className="md:col-span-2" error={err(`sections.${i}.text`)}>
                      <Textarea rows={6} value={sec.text} onChange={(e) => updateSection(sec.id, { text: e.target.value })} />
                    </Field>
                  )}
                  {(sec.type === 'hero' || sec.type === 'about') && (
                    <Field label={sec.type === 'hero' ? 'Imagem de fundo' : 'Foto'} className="md:col-span-2" hint={sec.type === 'hero' ? 'Sem imagem, usamos a foto de um imóvel em destaque.' : undefined}>
                      <SingleImageUpload value={sec.imageUrl} onChange={(url) => updateSection(sec.id, { imageUrl: url })} />
                    </Field>
                  )}
                  {sec.type === 'testimonials' && (
                    <div className="md:col-span-2 space-y-3">
                      <Label>Depoimentos</Label>
                      {s.testimonials.map((t, ti) => (
                        <div key={t.id} className="grid grid-cols-1 md:grid-cols-[200px_1fr_auto] gap-2 items-start">
                          <Input
                            aria-label={`Nome do cliente (depoimento ${ti + 1})`}
                            placeholder="Nome do cliente"
                            value={t.name}
                            onChange={(e) =>
                              setS((prev) => ({ ...prev, testimonials: prev.testimonials.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)) }))
                            }
                          />
                          <Textarea
                            rows={2}
                            aria-label={`Texto do depoimento ${ti + 1}`}
                            placeholder="O que o cliente disse"
                            value={t.text}
                            onChange={(e) =>
                              setS((prev) => ({ ...prev, testimonials: prev.testimonials.map((x) => (x.id === t.id ? { ...x, text: e.target.value } : x)) }))
                            }
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remover depoimento ${ti + 1}`}
                            onClick={() => setS((prev) => ({ ...prev, testimonials: prev.testimonials.filter((x) => x.id !== t.id) }))}
                          >
                            <Trash2 className="w-4 h-4 text-red-800 dark:text-red-400" />
                          </Button>
                          {(err(`testimonials.${ti}.name`) || err(`testimonials.${ti}.text`)) && (
                            <p className="text-xs text-red-800 dark:text-red-400 md:col-span-3">Preencha nome e depoimento.</p>
                          )}
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setS((prev) => ({ ...prev, testimonials: [...prev.testimonials, { id: newId(), name: '', text: '' }] }))}
                      >
                        <Plus className="w-4 h-4" /> Adicionar depoimento
                      </Button>
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </TabsPanel>

        {/* EXIBIÇÃO */}
        <TabsPanel value="imoveis" className="space-y-6">
          <Card className={cardCls}>
            <CardHeader>
              <CardTitle>Informações dos imóveis</CardTitle>
              <CardDescription>Escolha o que o visitante vê nos cartões e na página de cada imóvel.</CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              <ToggleRow label="Preço" hint="Desligado: aparece “Consulte”." checked={s.listing.showPrice} onChange={(v) => update('listing', { showPrice: v })} />
              <ToggleRow label="Área (m²)" checked={s.listing.showArea} onChange={(v) => update('listing', { showArea: v })} />
              <ToggleRow label="Quartos" checked={s.listing.showBedrooms} onChange={(v) => update('listing', { showBedrooms: v })} />
              <ToggleRow label="Banheiros" checked={s.listing.showBathrooms} onChange={(v) => update('listing', { showBathrooms: v })} />
              <ToggleRow label="Vagas" checked={s.listing.showParking} onChange={(v) => update('listing', { showParking: v })} />
              <ToggleRow label="Valor do condomínio" checked={s.listing.showCondoFee} onChange={(v) => update('listing', { showCondoFee: v })} />
              <ToggleRow label="Construtora" checked={s.listing.showBuilder} onChange={(v) => update('listing', { showBuilder: v })} />
              <ToggleRow label="Endereço completo" hint="Desligado: mostra só bairro e cidade." checked={s.listing.showAddress} onChange={(v) => update('listing', { showAddress: v })} />
              <ToggleRow label="Mostrar imóveis vendidos" hint="Aparecem no fim das listagens de imóveis com uma faixa “Vendido”. Desligado: somem da listagem (o link direto continua funcionando)." checked={s.listing.showSold} onChange={(v) => update('listing', { showSold: v })} />
            </CardContent>
          </Card>
          <Card className={cardCls}>
            <CardHeader>
              <CardTitle>Menu do site</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              <ToggleRow label="Link “Comprar”" checked={s.navigation.showSale} onChange={(v) => update('navigation', { showSale: v })} />
              <ToggleRow label="Link “Alugar”" checked={s.navigation.showRent} onChange={(v) => update('navigation', { showRent: v })} />
              <ToggleRow label="Link “Sobre”" checked={s.navigation.showAbout} onChange={(v) => update('navigation', { showAbout: v })} />
              <ToggleRow label="Link “Contato”" checked={s.navigation.showContact} onChange={(v) => update('navigation', { showContact: v })} />
            </CardContent>
          </Card>
        </TabsPanel>

        {/* WHATSAPP */}
        <TabsPanel value="whatsapp" className="space-y-6">
          <Card className={cardCls}>
            <CardHeader>
              <CardTitle>Contatos de WhatsApp</CardTitle>
              <CardDescription>
                Quando houver mais de um, o visitante escolhe com quem quer falar. Use o número com DDI e DDD, só números (ex: 5511999999999).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {s.whatsapp.contacts.length === 0 && (
                <p role="status" className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-800 dark:text-amber-200">
                  Nenhum contato cadastrado: os botões de WhatsApp não vão aparecer no site. Toque em “Adicionar contato”.
                </p>
              )}
              {s.whatsapp.contacts.map((c, ci) => {
                const setContact = (patch: Partial<typeof c>) =>
                  update('whatsapp', { contacts: s.whatsapp.contacts.map((x) => (x.id === c.id ? { ...x, ...patch } : x)) });
                return (
                  <div key={c.id} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-2 items-start rounded-xl border border-border p-3">
                    <Field label="Nome" error={err(`whatsapp.contacts.${ci}.name`)}>
                      <Input value={c.name} onChange={(e) => setContact({ name: e.target.value })} placeholder="Ex: Maria" />
                    </Field>
                    <Field label="Função (opcional)" error={err(`whatsapp.contacts.${ci}.role`)}>
                      <Input value={c.role} onChange={(e) => setContact({ role: e.target.value })} placeholder="Ex: Corretora" />
                    </Field>
                    <Field label="WhatsApp" error={err(`whatsapp.contacts.${ci}.phone`)}>
                      <Input inputMode="numeric" value={c.phone} onChange={(e) => setContact({ phone: e.target.value.replace(/\D/g, '') })} placeholder="5511999999999" />
                    </Field>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="md:mt-7"
                      aria-label={`Remover contato ${c.name || ci + 1}`}
                      onClick={() => update('whatsapp', { contacts: s.whatsapp.contacts.filter((x) => x.id !== c.id) })}
                    >
                      <Trash2 className="w-4 h-4 text-red-800 dark:text-red-400" />
                    </Button>
                  </div>
                );
              })}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => update('whatsapp', { contacts: [...s.whatsapp.contacts, { id: newId(), name: '', role: '', phone: '' }] })}
              >
                <Plus className="w-4 h-4" /> Adicionar contato
              </Button>
            </CardContent>
          </Card>
          <Card className={cardCls}>
            <CardHeader>
              <CardTitle>Mensagens automáticas</CardTitle>
              <CardDescription>Texto que já vem escrito quando o cliente abre o WhatsApp.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <ToggleRow label="Botão flutuante do WhatsApp" hint="Ícone fixo no canto da tela, em todas as páginas." checked={s.whatsapp.floatingButton} onChange={(v) => update('whatsapp', { floatingButton: v })} />
              <Field label="Mensagem padrão" error={err('whatsapp.defaultMessage')}>
                <Textarea rows={2} value={s.whatsapp.defaultMessage} onChange={(e) => update('whatsapp', { defaultMessage: e.target.value })} />
              </Field>
              <Field label="Mensagem na página de um imóvel" hint="{imovel} vira o nome do imóvel e {link} o endereço da página." error={err('whatsapp.propertyMessage')}>
                <Textarea rows={2} value={s.whatsapp.propertyMessage} onChange={(e) => update('whatsapp', { propertyMessage: e.target.value })} />
              </Field>
            </CardContent>
          </Card>
        </TabsPanel>

        {/* GOOGLE */}
        <TabsPanel value="seo" className="space-y-6">
          <Card className={cardCls}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Globe className="w-5 h-5" /> Aparência no Google</CardTitle>
              <CardDescription>Como o site aparece nos resultados de busca e quando o link é compartilhado.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <Field label="Título do site" hint={`Até 60 caracteres. Ex: "Imóveis em Campinas | ${s.company.name}"`} error={err('seo.title')}>
                <Input maxLength={70} value={s.seo.title} onChange={(e) => update('seo', { title: e.target.value })} placeholder={s.company.name} />
              </Field>
              <Field label="Descrição" hint="Até 160 caracteres. Diga o que a empresa faz e onde atua." error={err('seo.description')}>
                <Textarea maxLength={170} rows={3} value={s.seo.description} onChange={(e) => update('seo', { description: e.target.value })} placeholder={s.company.tagline} />
              </Field>
              <Field label="Palavras-chave" hint="Separadas por vírgula. Ex: apartamentos à venda, casas em Campinas" error={err('seo.keywords')}>
                <Input value={s.seo.keywords} onChange={(e) => update('seo', { keywords: e.target.value })} />
              </Field>
              <Field label="Imagem de compartilhamento" hint="Aparece quando o link do site é enviado no WhatsApp e redes sociais (ideal 1200×630).">
                <SingleImageUpload value={s.seo.ogImageUrl} onChange={(url) => update('seo', { ogImageUrl: url })} />
              </Field>
              <div className="rounded-xl border border-border bg-white p-4 max-w-xl">
                <p className="text-xs text-[#202124]">Prévia do resultado no Google</p>
                <p className="text-lg text-[#1a0dab] leading-tight truncate">{s.seo.title || s.company.name}</p>
                <p className="text-sm text-[#4d5156] line-clamp-2">{s.seo.description || s.company.tagline}</p>
              </div>
              <Field label="Código de verificação do Google Search Console" hint="Apenas o conteúdo (content) da meta tag google-site-verification." error={err('seo.googleSiteVerification')}>
                <Input value={s.seo.googleSiteVerification} onChange={(e) => update('seo', { googleSiteVerification: e.target.value })} />
              </Field>
            </CardContent>
          </Card>
          <Card className={cardCls}>
            <CardHeader>
              <CardTitle>Google Analytics e Google Ads</CardTitle>
              <CardDescription>
                Cliques no WhatsApp e formulários enviados são registrados como conversões para medir o resultado dos anúncios.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Field label="ID do Google Analytics 4" hint="Ex: G-ABC123XYZ" error={err('tracking.gaMeasurementId')}>
                <Input value={s.tracking.gaMeasurementId} onChange={(e) => update('tracking', { gaMeasurementId: e.target.value.trim().toUpperCase() })} />
              </Field>
              <Field label="ID da tag do Google Ads" hint="Ex: AW-123456789" error={err('tracking.googleAdsId')}>
                <Input value={s.tracking.googleAdsId} onChange={(e) => update('tracking', { googleAdsId: e.target.value.trim().toUpperCase() })} />
              </Field>
              <Field label="Rótulo de conversão: clique no WhatsApp" hint="Parte depois da barra em send_to (AW-123/rótulo)." error={err('tracking.whatsappConversionLabel')}>
                <Input value={s.tracking.whatsappConversionLabel} onChange={(e) => update('tracking', { whatsappConversionLabel: e.target.value.trim() })} />
              </Field>
              <Field label="Rótulo de conversão: formulário enviado" error={err('tracking.leadConversionLabel')}>
                <Input value={s.tracking.leadConversionLabel} onChange={(e) => update('tracking', { leadConversionLabel: e.target.value.trim() })} />
              </Field>
            </CardContent>
          </Card>
        </TabsPanel>
      </Tabs>

      {/* Sticky save bar */}
      <div className="fixed bottom-0 right-0 left-0 md:left-64 z-30 border-t border-border bg-background/95 backdrop-blur px-4 md:px-6 py-3 flex items-center justify-end gap-3">
        <div className="mr-auto min-w-0 text-sm" aria-live="polite">
          {formError ? (
            <p role="alert" className="flex items-start gap-1.5 text-red-800 dark:text-red-300">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /> {formError}
            </p>
          ) : saved ? (
            <p className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" /> Salvo! O site já foi atualizado.
            </p>
          ) : dirty ? (
            <p className="text-foreground/70">Alterações não salvas</p>
          ) : null}
        </div>
        <Button onClick={handleSave} disabled={save.isPending} size="lg" className="px-6 shrink-0">
          {save.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Salvar alterações
        </Button>
      </div>
    </div>
  );
}
