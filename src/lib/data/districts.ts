import type { District, Tier, FundFlow, WorksSummary, Beneficiaries, Nfhs, Compliance } from './types';
import { BLOCKS_RAW, SECTORS, DISTRICT_TOTALS, type RealBlock } from './real';

/**
 * 15 BLOCKS of Chandrapur district. Fund, works, priority/area and beneficiary-reported figures are
 * OFFICIAL — aggregated from the National DMF Portal's project records (see real.ts).
 * Released/advance/UC, Antyodaya, caste/gender shares and NFHS indicators are ILLUSTRATIVE
 * (not published on the national portal) and are derived deterministically.
 */

function rng(key: string) {
  let h = 1779033703 ^ key.length;
  for (let i = 0; i < key.length; i++) { h = Math.imul(h ^ key.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const r0 = Math.round;
const r1 = (n: number) => Math.round(n * 10) / 10;

export const TIER_CUTS = { A: 100, B: 60 }; // ₹ Cr sanctioned
function tierOf(sanctioned: number): Tier { return sanctioned > TIER_CUTS.A ? 'A' : sanctioned >= TIER_CUTS.B ? 'B' : 'C'; }

// Chandrapur-wide sector mix (official) — used to apportion each block's sanctioned ₹ across sectors.
const SECTOR_MIX = SECTORS.map((s) => ({ name: s.name, w: s.sanctioned / DISTRICT_TOTALS.sanctioned }));

/** Delivery score 0-100: completion (35) + utilisation (30) + few overdue (15) + high-priority ≥70% (10) + direct-area ≥70% (10). */
export function perfScore(t: { completionPct: number; utilPct: number; overduePct: number; hpPct: number; dirPct: number }): number {
  const hp = Math.min(1, t.hpPct / 70), dir = Math.min(1, t.dirPct / 70);
  const late = Math.max(0, 1 - t.overduePct / 15);
  return r0(t.completionPct * 0.35 + Math.min(100, t.utilPct) * 0.30 + late * 15 + hp * 10 + dir * 10);
}

function build(rd: RealBlock): District {
  const { id, name, nameMr, sanctioned, expenditure, works: total, completed, scrapped, inProgress, notStarted, overdue, beneficiaries: reachedReal, lat, lng } = rd;
  const rand = rng(id);
  const j = (spread: number) => (rand() - 0.5) * spread;

  const completionPct = (completed / total) * 100;
  const utilPct = (expenditure / sanctioned) * 100;
  const hpPct = (rd.hpAmt / sanctioned) * 100;
  const dirPct = (rd.dirAmt / sanctioned) * 100;
  const overduePct = inProgress ? (overdue / inProgress) * 100 : 0;
  const perf = perfScore({ completionPct, utilPct, overduePct, hpPct, dirPct });
  const health = Math.max(0, Math.min(1, perf / 100)); // 0-1, drives the illustrative fields below

  const advancePaid = r1(Math.max(0, (sanctioned - expenditure) * (0.12 + 0.1 * rand())));
  const ucPending = r1(advancePaid * (0.3 + 0.35 * (1 - health)));
  const funds: FundFlow = { collection: sanctioned, sanctioned, released: r1(expenditure + advancePaid), advancePaid, utilised: expenditure, ucPending };

  const works: WorksSummary = { total, completed, scrapped, inProgress, notStarted, delayed: overdue };

  const compliance: Compliance = {
    highPrioritySharePct: r0(hpPct),
    affectedAreaSpendPct: r0(dirPct),
    areaTaggedPct: 100,
  };

  const sectorSpend: Record<string, number> = {};
  SECTOR_MIX.forEach((s) => { sectorSpend[s.name] = r1(sanctioned * s.w); });

  // beneficiaries — `reached` is portal-reported; the rest is illustrative
  const reached = reachedReal;
  const affectedHouseholds = r0(reached / 4.6);
  const antyodayaCovered = r0(affectedHouseholds * (0.45 + 0.3 * health));
  const st = r0(reached * (0.12 + j(0.05)));
  const sc = r0(reached * (0.1 + j(0.02)));
  const women = r0(reached * 0.49);
  const beneficiaries: Beneficiaries = { affectedHouseholds, antyodayaCovered, sc, st, women, reached };

  // ILLUSTRATIVE NFHS-style placeholders — replace with the NFHS-5 Chandrapur fact sheet
  const nfhs: Nfhs = {
    institutionalDelivery: r0(90 + health * 5 + j(2)),
    childrenAnaemic: r0(60 - health * 6 + j(3)),
    womenAnaemic: r0(56 - health * 4 + j(3)),
    stuntedUnder5: r0(34 - health * 5 + j(3)),
    fullImmunization: r0(84 + health * 6 + j(2)),
    improvedSanitation: r0(72 + health * 10 + j(3)),
    safeDrinkingWater: r0(92 + health * 4 + j(2)),
  };

  const grievOpen = r0(2 + total * 0.004 + j(2));
  const grievSlaBreached = Math.max(0, r0(grievOpen * (0.08 + 0.18 * (1 - health))));

  return {
    id, name, nameMr, division: 'Chandrapur district', minerals: ['Coal', 'Limestone'],
    annualCollection: 0, cumulative: sanctioned, tier: tierOf(sanctioned),
    funds, works, sectorSpend, beneficiaries, nfhs, compliance, perf, grievOpen, grievSlaBreached, lat, lng,
  };
}

export const DISTRICTS: District[] = BLOCKS_RAW.map(build).sort((a, b) => b.cumulative - a.cumulative);

export const byId = (id: string): District | undefined => DISTRICTS.find((d) => d.id === id);
