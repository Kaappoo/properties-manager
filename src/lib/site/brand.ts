import { headers } from 'next/headers';
import { getTenantFromHeaders, type Tenant } from '@/lib/tenant';
import { getSiteSettings } from './data';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from './settings';
import { themeCssVariables, themeMode } from './theme';

const HEADING_FONTS: Record<SiteSettings['theme']['font'], string> = {
  moderna: 'var(--font-outfit)',
  elegante: 'var(--font-playfair)',
  classica: 'var(--font-lora)',
};

/**
 * The agency's brand for the back-office and login: the same theme, logo and
 * name the company set up for its public site (Configurar Site), so the tool
 * feels like theirs. Falls back to the default theme when there is no tenant.
 */
export async function getBrand(): Promise<{ tenant: Tenant | null; settings: SiteSettings; mode: 'light' | 'dark'; css: string }> {
  const tenant = getTenantFromHeaders(await headers());
  const settings = tenant ? await getSiteSettings() : DEFAULT_SITE_SETTINGS;
  const mode = themeMode(settings.theme);
  const vars: Record<string, string> = {
    ...themeCssVariables(settings.theme),
    // Sidebar: a step darker than the page on dark themes, the card colour on light ones.
    '--sidebar': mode === 'dark' ? 'color-mix(in oklab, var(--background) 70%, black)' : 'var(--card)',
    '--sidebar-foreground': 'var(--foreground)',
    '--sidebar-primary': 'var(--primary)',
    '--sidebar-primary-foreground': 'var(--primary-foreground)',
    '--sidebar-accent': 'var(--muted)',
    '--sidebar-accent-foreground': 'var(--foreground)',
    '--sidebar-border': 'var(--border)',
    '--sidebar-ring': 'var(--primary)',
    '--chart-1': 'var(--primary)',
    // The main colour as text: pulled toward the text colour so it stays readable on its own tints.
    '--primary-ink': `color-mix(in oklab, var(--primary) ${mode === 'dark' ? 80 : 72}%, var(--foreground))`,
    '--site-heading': HEADING_FONTS[settings.theme.font] ?? HEADING_FONTS.moderna,
    '--primary-soft': 'color-mix(in srgb, var(--primary) 12%, transparent)',
    '--primary-strong': 'color-mix(in srgb, var(--primary) 85%, black)',
  };
  // On :root (not a wrapper) so dialogs and select menus, portalled into <body>, get it too.
  const css = `:root{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';')};color-scheme:${mode}}`;

  const brandTenant: Tenant | null = tenant && {
    ...tenant,
    name: settings.company.name || tenant.name,
    logoShort: settings.company.shortName || tenant.logoShort,
    logoUrl: settings.company.logoUrl || tenant.logoUrl,
  };
  return { tenant: brandTenant, settings, mode, css };
}
