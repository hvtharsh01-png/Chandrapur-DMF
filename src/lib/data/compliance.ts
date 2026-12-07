import type { District, Rag } from './types';
import { DISTRICT_TOTALS } from './real';

/**
 * PMKKKY 2024 compliance framework — 10 mandates · 23 checkpoints (applies to every DMF Trust;
 * Maharashtra DMF Rules were notified 01/09/2016).
 *
 * HONESTY RULE: the national portal only exposes what can be computed from project records. So:
 *   • Mandate 1 · checkpoint 1  — inferred: every Chandrapur project carries a Direct / Indirect tag.
 *   • Mandate 7 · both checkpoints — computed (70:30 priority split; ≥70% in directly-affected areas),
 *     per block AND for the whole district.
 *   • Everything else is "not assessed" until the District Mineral Foundation, Chandrapur supplies its records.
 *
 * ➜ To record what the Trust reports, fill `DMFT_INPUT` below ('ok' | 'partial' | 'no'). Those district-level
 *   statuses then flow into the district row and every block row of the compliance matrix.
 */

export type Chk = 'ok' | 'partial' | 'no' | 'na';
export interface MandateCheck { label: string; status: Chk }
export interface MandateEval { n: number; name: string; checks: MandateCheck[]; met: number; total: number; assessed: number }

export const MANDATES: { n: number; name: string; checks: string[] }[] = [
  { n: 1, name: 'Identification of Mining Areas', checks: [
    'Direct & indirect mining areas identified (15 km / 25 km)',
    'Use of Space Research Application Centre',
    'Affected areas approved by the Governing Council' ] },
  { n: 2, name: 'Identification of Affected People', checks: [
    'Enumeration of mining-affected people undertaken',
    'Affected-people list approved by Gram Sabha & Governing Council' ] },
  { n: 3, name: 'Preparation of Perspective Plan', checks: [
    'Baseline survey / need assessment undertaken',
    'Five-year perspective plan from need assessment',
    'Annual Action Plan from the perspective plan' ] },
  { n: 4, name: 'Audit Report', checks: [
    'Trust accounts audited (all financial years since inception)',
    'Audit Reports approved by the Governing Council',
    'Audit Reports laid before the State Legislative Assembly' ] },
  { n: 5, name: 'Annual Report', checks: [
    'Annual Reports prepared (all financial years)',
    'Annual reports capture activities (with images)',
    'Annual Reports approved by the Governing Council',
    'Annual Reports published after Governing Council approval' ] },
  { n: 6, name: 'Endowment Fund', checks: [
    'Annual accrual more than ₹10 Crore',
    'Endowment fund provisioned (≤ 10% of receipts)' ] },
  { n: 7, name: '70 : 30 Allocation Ratio', checks: [
    'Ratio maintained — priority vs other-priority sectors',
    'Ratio maintained — direct vs indirect affected areas' ] },
  { n: 8, name: 'Holding of Governing Council', checks: [
    'Minimum two Governing Council meetings held in a financial year' ] },
  { n: 9, name: 'Public Disclosure on District Website', checks: [
    'Affected areas, people, plans & all reports published',
    'Voluntary disclosures made under the Right to Information Act' ] },
  { n: 10, name: 'Compliance to Fund Transfer', checks: [
    'No funds transferred to State Government / other scheme / district' ] },
];
export const TOTAL_CHECKS = MANDATES.reduce((s, m) => s + m.checks.length, 0); // 23

/** District Mineral Foundation, Chandrapur's own district-level status for the checkpoints the portal cannot show.
 *  'na' = not yet supplied. Edit these as the Trust reports (one array per mandate, in order). */
export const DMFT_INPUT: Chk[][] = [
  ['na', 'na', 'na'],        // 1 mining areas  (checkpoint 1 is inferred separately)
  ['na', 'na'],              // 2 affected people
  ['na', 'na', 'na'],        // 3 perspective plan
  ['na', 'na', 'na'],        // 4 audit report
  ['na', 'na', 'na', 'na'],  // 5 annual report
  ['na', 'na'],              // 6 endowment fund
  ['na', 'na'],              // 7 (overridden by computed values)
  ['na'],                    // 8 governing council
  ['na', 'na'],              // 9 public disclosure
  ['na'],                    // 10 fund transfer
];

/** 70% floor tests → ok (≥70) · partial (60–69) · no (<60). */
const floor70 = (p: number): Chk => (p >= 70 ? 'ok' : p >= 60 ? 'partial' : 'no');

function evalMandates(hpPct: number, dirPct: number, taggedPct: number): MandateEval[] {
  return MANDATES.map((m, mi) => {
    const statuses: Chk[] = [...(DMFT_INPUT[mi] ?? [])];
    if (mi === 0) statuses[0] = taggedPct >= 95 ? 'ok' : taggedPct >= 70 ? 'partial' : 'no';
    if (mi === 6) { statuses[0] = floor70(hpPct); statuses[1] = floor70(dirPct); }
    const checks = m.checks.map((label, ci) => ({ label, status: (statuses[ci] ?? 'na') as Chk }));
    const met = checks.filter((x) => x.status === 'ok' || x.status === 'partial').length;
    const assessed = checks.filter((x) => x.status !== 'na').length;
    return { n: m.n, name: m.name, checks, met, total: m.checks.length, assessed };
  });
}

function summarise(mandates: MandateEval[]) {
  const met = mandates.reduce((s, m) => s + m.met, 0);
  const assessed = mandates.reduce((s, m) => s + m.assessed, 0);
  return { met, assessed, total: TOTAL_CHECKS, pct: assessed ? Math.round((met / assessed) * 100) : 0, mandates };
}

/** Status of one block across the 10 mandates (computed rows from real data; the rest from DMFT_INPUT). */
export function compliance23(d: District) {
  // a block with no project in the selected year has nothing to assess
  if (!d.works.total) return summarise(MANDATES.map((m) => ({ n: m.n, name: m.name, checks: m.checks.map((label) => ({ label, status: 'na' as Chk })), met: 0, total: m.checks.length, assessed: 0 })));
  return summarise(evalMandates(d.compliance.highPrioritySharePct, d.compliance.affectedAreaSpendPct, d.compliance.areaTaggedPct));
}

/** Status of the District Mineral Foundation, Chandrapur as a whole (district-wide figures). */
export function districtCompliance23(totals: typeof DISTRICT_TOTALS = DISTRICT_TOTALS) {
  const hp = (totals.highPriorityAmt / totals.sanctioned) * 100;
  const dir = (totals.directAmt / totals.sanctioned) * 100;
  return summarise(evalMandates(hp, dir, 100));
}

/** RAG for the share of ASSESSED checkpoints met. */
export function ragForPct(pct: number): Rag { return pct >= 80 ? 'ok' : pct >= 50 ? 'warn' : 'bad'; }
export function complianceRag(d: District): Rag { return ragForPct(compliance23(d).pct); }

/** Share (%) of assessed checkpoints met — for block drill-downs. */
export function complianceScore(d: District): number { return compliance23(d).pct; }

/** The two statutory 70% floors, evaluated for a block. */
export function floorsRag(d: District): Rag {
  const { highPrioritySharePct: hp, affectedAreaSpendPct: aa } = d.compliance;
  if (hp >= 70 && aa >= 70) return 'ok';
  if (hp < 60 && aa < 60) return 'bad';
  return 'warn';
}
