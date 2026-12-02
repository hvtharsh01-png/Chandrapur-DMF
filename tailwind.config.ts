import type { Config } from 'tailwindcss';

/**
 * Chandrapur DMF — IoT blue + orange theme: a deep-navy → azure `brand` scale on a slate neutral base,
 * with `gold` (legacy alias, kept so older class names resolve) / `accent` carrying the orange highlight.
 * RAG status (green/amber/red) is unchanged so status colours keep their meaning.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef5ff', 100: '#d9e8ff', 200: '#b6d3fb', 300: '#8fbbf7', 400: '#5b9bf0',
          500: '#2f7de1', 600: '#1d63c8', 700: '#144a9c', 800: '#0e2f6b', 900: '#081b45',
        },
        bg: '#f8fafc',        // slate-50
        line: '#e2e8f0',      // slate-200
        muted: '#64748b',     // slate-500
        ink: { DEFAULT: '#0f172a', soft: '#475569', faint: '#94a3b8', 2: '#1e293b', 3: '#334155' },
        // orange accent (legacy name `gold` kept so existing bg-gold / ring-gold-deep classes become orange)
        gold: { DEFAULT: '#f97316', deep: '#ea580c', soft: '#ffedd5' },
        accent: { DEFAULT: '#f97316', deep: '#ea580c', soft: '#ffedd5' },
        green: { DEFAULT: '#15803d', bg: '#dcfce7' },
        amber: { DEFAULT: '#b45309', deep: '#d97706', bg: '#fef3c7' },
        red: { DEFAULT: '#be123c', bg: '#ffe4e6' },
        blue: { DEFAULT: '#1d4ed8', bg: '#dbeafe' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(15,23,42,0.05), 0 1px 2px -1px rgba(15,23,42,0.04)',
        soft: '0 4px 24px -8px rgba(29,99,200,0.18)',
        lift: '0 18px 44px -18px rgba(8,27,69,0.28)',
      },
      borderRadius: { xl2: '1rem' },
      keyframes: {
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-4px)' } },
        loginIn: { from: { opacity: '0.55', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { floaty: 'floaty 6s ease-in-out infinite' },
    },
  },
  plugins: [],
};
export default config;
