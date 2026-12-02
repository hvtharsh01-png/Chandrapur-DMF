import { WORKS, DISTRICTS } from './index';
import type { Rag } from './types';

/** Block HQ coordinates (lat, lng) for geo-tagging field works on the map. */
export const BLOCK_COORDS: Record<string, [number, number]> = Object.fromEntries(DISTRICTS.map((d) => [d.name, [d.lat, d.lng]]));

export interface FieldEntry {
  id: string;
  work: string;
  workId: string;
  sector: string;
  district: string;
  lat: number;
  lng: number;
  benefitted: number;     // beneficiaries benefitted (verified at site) — ILLUSTRATIVE
  photos: number;         // geo-tagged site photos uploaded — ILLUSTRATIVE
  date: string;
  status: 'verified' | 'pending' | 'flagged';
  rag: Rag;
}

// deterministic hash for stable jitter / counts
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0);
}

/** One illustrative field-visit record per real work (first 24 of the register); the project is real, the visit data is a placeholder. */
export const FIELD_ENTRIES: FieldEntry[] = WORKS.slice(0, 24).map((w) => {
  const base = BLOCK_COORDS[w.district] ?? [20.0, 79.3];
  const hv = hash(w.id);
  const jLat = ((hv % 100) / 100 - 0.5) * 0.14;
  const jLng = (((hv >> 7) % 100) / 100 - 0.5) * 0.14;
  const benefitted = Math.round((w.progressPct / 100) * (700 + (hv % 2600)));
  const photos = 2 + (hv % 7);
  const status: FieldEntry['status'] = w.rag === 'ok' ? 'verified' : w.rag === 'bad' ? 'flagged' : 'pending';
  return {
    id: `FV-${w.id.slice(-8)}`,
    work: w.name, workId: w.id, sector: w.sector, district: w.district,
    lat: +(base[0] + jLat).toFixed(4), lng: +(base[1] + jLng).toFixed(4),
    benefitted, photos, date: '2026-11-18', status, rag: w.rag,
  };
});

export const FIELD_TOTALS = {
  sites: FIELD_ENTRIES.length,
  photos: FIELD_ENTRIES.reduce((s, e) => s + e.photos, 0),
  benefitted: FIELD_ENTRIES.reduce((s, e) => s + e.benefitted, 0),
  verified: FIELD_ENTRIES.filter((e) => e.status === 'verified').length,
  pending: FIELD_ENTRIES.filter((e) => e.status === 'pending').length,
  flagged: FIELD_ENTRIES.filter((e) => e.status === 'flagged').length,
};
