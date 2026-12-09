import { z } from 'zod';

/**
 * Website configuration edited in the back-office (/admin/site).
 *
 * Everything the company can customize lives here: company info, theme, which
 * home sections appear (and in which order), which details show on property
 * cards, WhatsApp contacts, SEO and ad tracking.
 *
 * Stored as JSON in `site_settings` so adding an option never needs a migration.
 * Unknown/missing keys fall back to DEFAULT_SITE_SETTINGS (see parseSiteSettings).
 */

export const THEME_PRESETS = {
  'noite-dourada': {
    label: 'Noite Dourada',
    mode: 'dark',
    background: '#0b1020',
    foreground: '#f5f6fa',
    card: '#151c33',
    muted: '#1d2540',
    mutedForeground: '#a7aec2',
    border: '#262f4d',
    primary: '#f2c14e',
  },
  'classico-claro': {
    label: 'Clássico Claro',
    mode: 'light',
    background: '#ffffff',
    foreground: '#111827',
    card: '#f7f7f8',
    muted: '#f1f2f4',
    mutedForeground: '#5b6170',
    border: '#e4e6ea',
    primary: '#1e3a8a',
  },
  'areia-terracota': {
    label: 'Areia & Terracota',
    mode: 'light',
    background: '#fbf8f3',
    foreground: '#2b211b',
    card: '#ffffff',
    muted: '#f2ece3',
    mutedForeground: '#6f6257',
    border: '#e7ddd0',
    primary: '#b4532a',
  },
  'verde-mata': {
    label: 'Verde Mata',
    mode: 'light',
    background: '#f7faf8',
    foreground: '#13221a',
    card: '#ffffff',
    muted: '#eaf1ec',
    mutedForeground: '#56685d',
    border: '#d9e4dc',
    primary: '#1f6b45',
  },
  grafite: {
    label: 'Grafite',
    mode: 'dark',
    background: '#111214',
    foreground: '#f4f4f5',
    card: '#1b1c1f',
    muted: '#232428',
    mutedForeground: '#a1a1aa',
    border: '#2e3035',
    primary: '#e4572e',
  },
} as const;

export type ThemePresetId = keyof typeof THEME_PRESETS;
const presetIds = Object.keys(THEME_PRESETS) as [ThemePresetId, ...ThemePresetId[]];

export const FONT_OPTIONS = {
  moderna: { label: 'Moderna', description: 'Limpa e atual' },
  elegante: { label: 'Elegante', description: 'Títulos com serifa, sofisticada' },
  classica: { label: 'Clássica', description: 'Tradicional e confiável' },
} as const;
export type FontOptionId = keyof typeof FONT_OPTIONS;

export const RADIUS_OPTIONS = {
  reto: { label: 'Reto', value: '0.25rem' },
  suave: { label: 'Suave', value: '0.75rem' },
  arredondado: { label: 'Arredondado', value: '1.25rem' },
} as const;
export type RadiusOptionId = keyof typeof RADIUS_OPTIONS;

export const SECTION_TYPES = {
  hero: { label: 'Banner principal', description: 'Primeira área do site, com título, imagem e busca.' },
  featured: { label: 'Imóveis em destaque', description: 'Imóveis marcados como destaque (ou os mais recentes).' },
  latest: { label: 'Imóveis recentes', description: 'Os últimos imóveis cadastrados.' },
  neighborhoods: { label: 'Bairros', description: 'Atalhos para os bairros com imóveis disponíveis.' },
  about: { label: 'Sobre a empresa', description: 'Texto de apresentação com foto.' },
  testimonials: { label: 'Depoimentos', description: 'Opiniões de clientes.' },
  cta: { label: 'Chamada para WhatsApp', description: 'Faixa convidando o visitante a conversar.' },
  contact: { label: 'Contato', description: 'Contatos de WhatsApp e formulário.' },
} as const;
export type SectionType = keyof typeof SECTION_TYPES;
const sectionTypeIds = Object.keys(SECTION_TYPES) as [SectionType, ...SectionType[]];

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use uma cor no formato #RRGGBB');
const optionalUrl = z.union([z.literal(''), z.string().url('URL inválida')]);

export const sectionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(sectionTypeIds),
  enabled: z.boolean(),
  title: z.string().max(120),
  subtitle: z.string().max(300),
  text: z.string().max(4000),
  imageUrl: optionalUrl,
  limit: z.number().int().min(1).max(24),
});
export type SiteSection = z.infer<typeof sectionSchema>;

export const whatsappContactSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Informe o nome').max(60),
  role: z.string().max(60),
  /** Digits only, with country code, e.g. 5511999999999 */
  phone: z.string().regex(/^\d{10,15}$/, 'Use apenas números com DDI e DDD, ex: 5511999999999'),
});
export type WhatsappContact = z.infer<typeof whatsappContactSchema>;

export const testimonialSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  text: z.string().min(1).max(600),
});

export const siteSettingsSchema = z.object({
  company: z.object({
    name: z.string().min(1).max(80),
    shortName: z.string().max(6),
    tagline: z.string().max(140),
    description: z.string().max(600),
    logoUrl: optionalUrl,
    creci: z.string().max(40),
    email: z.union([z.literal(''), z.string().email('E-mail inválido')]),
    phone: z.string().max(30),
    address: z.string().max(200),
    city: z.string().max(80),
    state: z.string().max(2),
    businessHours: z.string().max(120),
    instagram: optionalUrl,
    facebook: optionalUrl,
    mapsUrl: optionalUrl,
  }),
  theme: z.object({
    preset: z.enum(presetIds),
    /** Optional override of the preset's main colour */
    primaryColor: z.union([z.literal(''), hexColor]),
    font: z.enum(['moderna', 'elegante', 'classica']),
    radius: z.enum(['reto', 'suave', 'arredondado']),
  }),
  navigation: z.object({
    showSale: z.boolean(),
    showRent: z.boolean(),
    showAbout: z.boolean(),
    showContact: z.boolean(),
  }),
  /** Which details appear on property cards and pages */
  listing: z.object({
    showPrice: z.boolean(),
    showArea: z.boolean(),
    showBedrooms: z.boolean(),
    showBathrooms: z.boolean(),
    showParking: z.boolean(),
    showCondoFee: z.boolean(),
    showBuilder: z.boolean(),
    showAddress: z.boolean(),
    showSold: z.boolean(),
  }),
  sections: z.array(sectionSchema),
  testimonials: z.array(testimonialSchema),
  whatsapp: z.object({
    contacts: z.array(whatsappContactSchema),
    floatingButton: z.boolean(),
    /** Message pre-filled when opening WhatsApp from a generic page */
    defaultMessage: z.string().max(300),
    /** Message pre-filled from a property page. {imovel} and {link} are replaced. */
    propertyMessage: z.string().max(300),
  }),
  seo: z.object({
    title: z.string().max(70),
    description: z.string().max(170),
    keywords: z.string().max(300),
    ogImageUrl: optionalUrl,
    googleSiteVerification: z.string().max(100),
  }),
  tracking: z.object({
    /** Google Analytics 4, e.g. G-XXXXXXX */
    gaMeasurementId: z.union([z.literal(''), z.string().regex(/^G-[A-Z0-9]+$/, 'Formato: G-XXXXXXX')]),
    /** Google Ads tag, e.g. AW-123456789 */
    googleAdsId: z.union([z.literal(''), z.string().regex(/^AW-\d+$/, 'Formato: AW-123456789')]),
    /** Conversion label fired when someone clicks a WhatsApp button */
    whatsappConversionLabel: z.string().max(60),
    /** Conversion label fired when the contact form is sent */
    leadConversionLabel: z.string().max(60),
  }),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

const section = (
  type: SectionType,
  title: string,
  subtitle = '',
  extra: Partial<SiteSection> = {}
): SiteSection => ({
  id: type,
  type,
  enabled: true,
  title,
  subtitle,
  text: '',
  imageUrl: '',
  limit: 6,
  ...extra,
});

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  company: {
    name: 'Pacheco & Andrade',
    shortName: 'P&A',
    tagline: 'Imóveis selecionados com atendimento próximo',
    description:
      'Ajudamos você a encontrar o imóvel certo, com atendimento pessoal do primeiro contato até a entrega das chaves.',
    logoUrl: '',
    creci: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    businessHours: 'Seg a Sex, 9h às 18h · Sáb, 9h às 13h',
    instagram: '',
    facebook: '',
    mapsUrl: '',
  },
  theme: {
    preset: 'noite-dourada',
    primaryColor: '',
    font: 'moderna',
    radius: 'suave',
  },
  navigation: {
    showSale: true,
    showRent: true,
    showAbout: true,
    showContact: true,
  },
  listing: {
    showPrice: true,
    showArea: true,
    showBedrooms: true,
    showBathrooms: true,
    showParking: true,
    showCondoFee: true,
    showBuilder: true,
    showAddress: true,
    showSold: false,
  },
  sections: [
    section('hero', 'Encontre o imóvel ideal para você', 'Apartamentos, casas e oportunidades selecionadas, com atendimento direto pelo WhatsApp.'),
    section('featured', 'Imóveis em destaque', 'Selecionamos algumas das melhores oportunidades do momento.'),
    section('neighborhoods', 'Explore por bairro', 'Veja os imóveis disponíveis em cada região.'),
    section('about', 'Sobre nós', '', {
      text: 'Somos uma empresa familiar apaixonada por imóveis. Conhecemos cada região em que atuamos e acompanhamos você em todas as etapas da negociação, com transparência e atenção.',
    }),
    section('latest', 'Novidades', 'Os imóveis que acabaram de chegar.', { enabled: false }),
    section('testimonials', 'O que nossos clientes dizem', '', { enabled: false }),
    section('cta', 'Não encontrou o que procura?', 'Fale com a gente no WhatsApp e encontramos o imóvel certo para você.'),
    section('contact', 'Fale conosco', 'Escolha com quem prefere conversar ou deixe sua mensagem.'),
  ],
  testimonials: [],
  whatsapp: {
    contacts: [],
    floatingButton: true,
    defaultMessage: 'Olá! Vim pelo site e gostaria de mais informações sobre os imóveis.',
    propertyMessage: 'Olá! Tenho interesse no imóvel "{imovel}" que vi no site: {link}',
  },
  seo: {
    title: '',
    description: '',
    keywords: '',
    ogImageUrl: '',
    googleSiteVerification: '',
  },
  tracking: {
    gaMeasurementId: '',
    googleAdsId: '',
    whatsappConversionLabel: '',
    leadConversionLabel: '',
  },
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Deep merge where `override` wins; arrays are replaced, not merged. */
function deepMerge<T>(base: T, override: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(override)) {
    return (override === undefined ? base : override) as T;
  }
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    if (!(key in base)) continue; // drop unknown keys
    const baseValue = (base as Record<string, unknown>)[key];
    out[key] = isPlainObject(baseValue) ? deepMerge(baseValue, value) : value;
  }
  return out as T;
}

/**
 * Turns whatever is stored in the database into valid settings.
 * Each top-level group is validated on its own, so one bad value never wipes
 * out the rest of the configuration.
 */
export function parseSiteSettings(raw: unknown): SiteSettings {
  const merged = deepMerge(DEFAULT_SITE_SETTINGS, raw);
  const result = {} as Record<keyof SiteSettings, unknown>;
  const shape = siteSettingsSchema.shape;
  for (const key of Object.keys(shape) as (keyof SiteSettings)[]) {
    const parsed = shape[key].safeParse(merged[key]);
    result[key] = parsed.success ? parsed.data : DEFAULT_SITE_SETTINGS[key];
  }
  const settings = result as SiteSettings;

  // Make sure every section type exists exactly once (new types get appended disabled).
  const seen = new Set<SectionType>();
  settings.sections = settings.sections.filter((s) => {
    if (seen.has(s.type)) return false;
    seen.add(s.type);
    return true;
  });
  for (const def of DEFAULT_SITE_SETTINGS.sections) {
    if (!seen.has(def.type)) settings.sections.push({ ...def, enabled: false });
  }
  return settings;
}

/** Builds a wa.me link. */
export function whatsappLink(phone: string, message?: string) {
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${phone}${text}`;
}

/** Formats 5511999999999 as +55 (11) 99999-9999 for display. */
export function formatPhone(phone: string) {
  const m = phone.match(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/);
  if (!m) return phone;
  return `+${m[1]} (${m[2]}) ${m[3]}-${m[4]}`;
}
