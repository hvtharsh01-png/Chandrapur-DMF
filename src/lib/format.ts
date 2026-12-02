/** Indian-locale formatting helpers (lakh/crore grouping). */

export const inr = (n: number): string => n.toLocaleString('en-IN');

/** ₹ in crore, e.g. crore(412) -> "₹412 Cr". `dp` controls decimals. */
export function crore(n: number, dp = 0): string {
  return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp })} Cr`;
}

/** Compact count, e.g. 12450 -> "12.5k", 2_100_000 -> "21.0 L". */
export function compact(n: number): string {
  if (Math.abs(n) >= 1e7) return `${(n / 1e7).toFixed(1)} Cr`;
  if (Math.abs(n) >= 1e5) return `${(n / 1e5).toFixed(1)} L`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return inr(n);
}

export const pct = (a: number, b: number): number => (b ? Math.round((a / b) * 100) : 0);

export const pct1 = (a: number, b: number): number => (b ? Math.round((a / b) * 1000) / 10 : 0);
