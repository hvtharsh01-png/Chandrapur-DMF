import { DISTRICTS } from './index';
import type { District } from './types';

/** Map centre fallback; the map fits itself to the bundled block polygons (public/geo/chandrapur_blocks.geojson). */
export const DISTRICT_CENTER: [number, number] = [20.1, 79.4];

export const blockById = (id: string): District | undefined => DISTRICTS.find((d) => d.id === id);

export type MetricKey = 'sanctioned' | 'perf' | 'utilised' | 'works';
export interface Metric {
  key: MetricKey; label: string; unit: string;
  value: (d: District) => number;
  fmt: (n: number) => string;
}
export const METRICS: Metric[] = [
  { key: 'sanctioned', label: 'Sanctioned', unit: '₹ Cr', value: (d) => d.cumulative, fmt: (n) => `₹${Math.round(n)} Cr` },
  { key: 'perf', label: 'Delivery score', unit: '/100', value: (d) => d.perf, fmt: (n) => `${Math.round(n)}/100` },
  { key: 'utilised', label: 'Expenditure', unit: '₹ Cr', value: (d) => d.funds.utilised, fmt: (n) => `₹${Math.round(n)} Cr` },
  { key: 'works', label: 'Projects', unit: '', value: (d) => d.works.total, fmt: (n) => Math.round(n).toLocaleString('en-IN') },
];

/** value range across blocks for a metric (for the colour scale). */
export function metricRange(m: Metric, list: District[] = DISTRICTS): [number, number] {
  const vals = list.map(m.value);
  return [Math.min(...vals), Math.max(...vals)];
}

/** blue choropleth: interpolate brand-100 → brand-700 by normalised value. */
const A = [217, 232, 255]; // #d9e8ff brand-100
const B = [20, 74, 156]; // #144a9c brand-700
export function shade(t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const ch = (i: number) => Math.round(A[i] + (B[i] - A[i]) * c);
  return `rgb(${ch(0)},${ch(1)},${ch(2)})`;
}
