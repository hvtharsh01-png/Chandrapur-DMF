/**
 * District Mineral Foundation, Chandrapur palette as plain constants (for Highcharts, inline SVG, etc.).
 * Aligned to the finance-dashboard portal: deep "royal" purple brand on slate. Mirrors tailwind.config.ts.
 */
export const BRAND = {
  50: '#eef5ff', 100: '#d9e8ff', 200: '#b6d3fb', 300: '#8fbbf7', 400: '#5b9bf0',
  500: '#2f7de1', 600: '#1d63c8', 700: '#144a9c', 800: '#0e2f6b', 900: '#081b45',
} as const;

export const C = {
  // brand (deep navy → azure — IoT family)
  brand: '#1d63c8',
  brandLight: '#2f7de1',
  brandDeep: '#144a9c',
  brandSoft: '#d9e8ff',
  // orange accent (legacy `gold` names kept so older references compile)
  gold: '#f97316',
  goldDeep: '#ea580c',
  ink: '#0f172a',
  ink2: '#1e293b',
  ink3: '#334155',
  bg: '#f8fafc',
  line: '#e2e8f0',
  muted: '#64748b',
  // RAG
  green: '#15803d',
  greenBg: '#dcfce7',
  amber: '#b45309',
  amberText: '#b45309',
  amberBg: '#fef3c7',
  red: '#be123c',
  redBg: '#ffe4e6',
  blue: '#1d4ed8',
  blueBg: '#dbeafe',
} as const;

export type Rag = 'ok' | 'warn' | 'bad' | 'na';
export const RAG: Record<Rag, { fg: string; bg: string; label: string }> = {
  ok: { fg: C.green, bg: C.greenBg, label: 'Compliant' },
  warn: { fg: C.amber, bg: C.amberBg, label: 'At risk' },
  bad: { fg: C.red, bg: C.redBg, label: 'Non-compliant' },
  na: { fg: C.muted, bg: '#eef1f5', label: 'Not applicable' },
};

/** Sector colour map for fund/spend charts (official PDF sector names + legacy names). */
export const SECTOR_COLORS: Record<string, string> = {
  // official sector names (DMF STATUS MAY 2026)
  'Drinking Water': '#0284c7',
  'Environment & Pollution': '#16a34a',
  Health: '#059669',
  Education: '#d97706',
  'Women & Child Welfare': '#be123c',
  'Aged & Disabled Welfare': '#0ea5e9',
  'Skill Dev. & Livelihood': '#0891b2',
  Sanitation: '#6366f1',
  Housing: '#94a3b8',
  Agriculture: '#65a30d',
  'Animal Husbandry': '#c2410c',
  'Other (Livelihood/Welfare)': '#38bdf8',
  'Physical Infrastructure': '#475569',
  Irrigation: '#0d9488',
  'Energy & Watershed': '#ca8a04',
  'Other (Transport/Cultural)': '#cbd5e1',
  // legacy / per-district names
  Nutrition: '#be123c',
  Livelihood: '#0891b2',
  Infrastructure: '#475569',
  Environment: '#16a34a',
  Other: '#cbd5e1',
};
