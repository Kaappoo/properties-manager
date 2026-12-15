import { RADIUS_OPTIONS, THEME_PRESETS, type SiteSettings } from './settings';

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
}

function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Picks black-ish or white text, whichever has the higher contrast ratio on `hex`. */
export function readableOn(hex: string) {
  const l = luminance(hex);
  const onWhite = 1.05 / (l + 0.05);
  const onDark = (l + 0.05) / (luminance('#111111') + 0.05);
  return onDark >= onWhite ? '#111111' : '#ffffff';
}

/**
 * CSS custom properties for the public website. They override the same tokens
 * the shadcn/ui components use, so inputs, selects and buttons follow the theme.
 */
export function themeCssVariables(theme: SiteSettings['theme']): Record<string, string> {
  const preset = THEME_PRESETS[theme.preset] ?? THEME_PRESETS['noite-dourada'];
  const primary = theme.primaryColor || preset.primary;
  return {
    '--background': preset.background,
    '--foreground': preset.foreground,
    '--card': preset.card,
    '--card-foreground': preset.foreground,
    '--popover': preset.card,
    '--popover-foreground': preset.foreground,
    '--primary': primary,
    '--primary-foreground': readableOn(primary),
    '--secondary': preset.muted,
    '--secondary-foreground': preset.foreground,
    '--muted': preset.muted,
    '--muted-foreground': preset.mutedForeground,
    '--accent': preset.muted,
    '--accent-foreground': preset.foreground,
    '--border': preset.border,
    '--input': preset.border,
    '--ring': primary,
    '--radius': RADIUS_OPTIONS[theme.radius]?.value ?? '0.75rem',
  };
}

export function themeMode(theme: SiteSettings['theme']) {
  return (THEME_PRESETS[theme.preset] ?? THEME_PRESETS['noite-dourada']).mode;
}

export function themePrimary(theme: SiteSettings['theme']) {
  return theme.primaryColor || (THEME_PRESETS[theme.preset] ?? THEME_PRESETS['noite-dourada']).primary;
}
