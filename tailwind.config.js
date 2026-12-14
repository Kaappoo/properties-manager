/**
 * CSS-variable colours wrapped in color-mix so Tailwind opacity modifiers work
 * (`bg-background/90`). A bare `var(--x)` silently drops the whole class.
 */
const v = (name) => `color-mix(in oklab, var(${name}) calc(<alpha-value> * 100%), transparent)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  // `dark:` follows the agency's theme (data-mode set by the site and back-office layouts), not the OS.
  darkMode: ['variant', '&:is(:root:has([data-mode="dark"]) *)'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: v('--background'),
        foreground: v('--foreground'),
        primary: {
          DEFAULT: v('--primary'),
          dark: 'oklch(0.78 0.14 81.05)',
          foreground: v('--primary-foreground'),
          ink: v('--primary-ink'),
        },
        card: {
          DEFAULT: v('--card'),
          foreground: v('--card-foreground'),
        },
        popover: {
          DEFAULT: v('--popover'),
          foreground: v('--popover-foreground'),
        },
        secondary: {
          DEFAULT: v('--secondary'),
          foreground: v('--secondary-foreground'),
        },
        muted: {
          DEFAULT: v('--muted'),
          foreground: v('--muted-foreground'),
        },
        accent: {
          DEFAULT: v('--accent'),
          foreground: v('--accent-foreground'),
        },
        destructive: {
          DEFAULT: v('--destructive'),
          foreground: v('--destructive-foreground'),
        },
        sidebar: {
          DEFAULT: v('--sidebar'),
          foreground: v('--sidebar-foreground'),
          primary: v('--sidebar-primary'),
          'primary-foreground': v('--sidebar-primary-foreground'),
          accent: v('--sidebar-accent'),
          'accent-foreground': v('--sidebar-accent-foreground'),
          border: v('--sidebar-border'),
          ring: v('--sidebar-ring'),
        },
        // Public site helpers
        'primary-soft': v('--primary-soft'),
        'primary-strong': v('--primary-strong'),
        border: v('--border'),
        input: v('--input'),
        ring: v('--ring'),
      },
      fontFamily: {
        sans: ['var(--font-outfit)', 'sans-serif'],
        heading: ['var(--site-heading, var(--font-outfit))', 'serif'],
      },
    },
  },
  plugins: [
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('tailwindcss-animate'),
    function ({ addVariant }) {
      addVariant('data-open', '&[data-open]')
      addVariant('data-closed', '&[data-closed]')
    }
  ],
}
