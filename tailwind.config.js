/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--color-bg-rgb) / <alpha-value>)',
        surface: 'rgb(var(--color-surface-rgb) / <alpha-value>)',
        card: 'rgb(var(--color-card-rgb) / <alpha-value>)',
        maroon: {
          DEFAULT: 'rgb(var(--color-maroon-rgb) / <alpha-value>)',
          hover: 'rgb(var(--color-maroon-hover-rgb) / <alpha-value>)',
          soft: 'var(--color-maroon-soft)',
        },
        terracotta: {
          DEFAULT: 'rgb(var(--color-terracotta-rgb) / <alpha-value>)',
          soft: 'var(--color-terracotta-soft)',
        },
        ink: 'rgb(var(--color-ink-rgb) / <alpha-value>)',
        muted: 'rgb(var(--color-muted-rgb) / <alpha-value>)',
        border: 'rgb(var(--color-border-rgb) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        editorial: '0 1px 2px rgba(57, 48, 43, 0.04), 0 8px 24px -12px rgba(57, 48, 43, 0.08)',
        'editorial-hover': '0 4px 12px rgba(57, 48, 43, 0.06), 0 16px 32px -14px rgba(57, 48, 43, 0.14)',
        'editorial-dark': '0 2px 6px rgba(0, 0, 0, 0.25), 0 12px 28px -12px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};
