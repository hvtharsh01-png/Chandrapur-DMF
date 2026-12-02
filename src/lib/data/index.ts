import { DISTRICTS, byId } from './districts';
import { DISTRICT_TOTALS, MH_STATE, INDIA, YEARWISE, SECTORS, AGENCIES, THEMES, SANCTION_LATEST_FY, TOP_PROJECTS, NOT_TAGGED } from './real';
import type { District, Tier, Work, Grievance } from './types';

export * from './types';
export { DISTRICTS, byId };
export * from './compliance';
export { DISTRICT_TOTALS, MH_STATE, INDIA, YEARWISE, SECTORS, AGENCIES, THEMES, SANCTION_LATEST_FY, NOT_TAGGED };

/** Block funding tiers (portal construct — see types.ts). */
export const TIERS: Record<Tier, { id: Tier; label: string; range: string; rule: string }> = {
  A: { id: 'A', label: 'Tier A', range: '> ₹100 Cr', rule: 'Largest programmes — candidates for a dedicated block implementation cell' },
  B: { id: 'B', label: 'Tier B', range: '₹60 – 100 Cr', rule: 'Mid-size programmes — monitor monthly through the block nodal officer' },
  C: { id: 'C', label: 'Tier C', range: '< ₹60 Cr', rule: 'Smaller programmes — standard quarterly review' },
};
export const TIER_ORDER: Tier[] = ['A', 'B', 'C'];
export const districtsByTier = (t: Tier): District[] => DISTRICTS.filter((d) => d.tier === t);

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const avg = (xs: number[]) => (xs.length ? sum(xs) / xs.length : 0);
const T = DISTRICT_TOTALS;

/** Chandrapur-district roll-up. Fund & works headline figures are the OFFICIAL portal totals; released / advance / UC
 *  split and Antyodaya / NFHS aggregates are derived or illustrative. (Kept under the name `STATE` for template compatibility.) */
export const STATE = {
  blocks: DISTRICTS.length,
  districts: DISTRICTS.length,                         // alias used by older components
  annualCollection: SANCTION_LATEST_FY,                // ₹ Cr sanctioned against FY 2025-26 so far
  cumulative: T.sanctioned,                            // ₹2,058.17 Cr sanctioned
  funds: {
    collection: T.sanctioned,
    sanctioned: T.sanctioned,
    released: sum(DISTRICTS.map((d) => d.funds.released)),
    advancePaid: sum(DISTRICTS.map((d) => d.funds.advancePaid)),
    utilised: T.expenditure,                           // ₹1,311.60 Cr spent
    ucPending: sum(DISTRICTS.map((d) => d.funds.ucPending)),
  },
  works: {
    total: T.works,                                    // 9,415
    completed: T.completed,                            // 7,268
    scrapped: T.scrapped,                              // 195
    inProgress: T.inProgress,                          // 1,422
    notStarted: T.notStarted,                          // 530
    delayed: T.overdue,                                // 280 ongoing past their estimated duration
  },
  beneficiaries: {
    affectedHouseholds: sum(DISTRICTS.map((d) => d.beneficiaries.affectedHouseholds)),
    antyodayaCovered: sum(DISTRICTS.map((d) => d.beneficiaries.antyodayaCovered)),
    sc: sum(DISTRICTS.map((d) => d.beneficiaries.sc)),
    st: sum(DISTRICTS.map((d) => d.beneficiaries.st)),
    women: sum(DISTRICTS.map((d) => d.beneficiaries.women)),
    reached: sum(DISTRICTS.map((d) => d.beneficiaries.reached)),
  },
  grievOpen: sum(DISTRICTS.map((d) => d.grievOpen)),
  grievSlaBreached: sum(DISTRICTS.map((d) => d.grievSlaBreached)),
  hpShare: Math.round((T.highPriorityAmt / T.sanctioned) * 100),        // 64% — below the 70% floor
  affectedAreaShare: Math.round((T.directAmt / T.sanctioned) * 100),    // 79% in directly-affected areas
  nfhs: {
    institutionalDelivery: Math.round(avg(DISTRICTS.map((d) => d.nfhs.institutionalDelivery))),
    childrenAnaemic: Math.round(avg(DISTRICTS.map((d) => d.nfhs.childrenAnaemic))),
    womenAnaemic: Math.round(avg(DISTRICTS.map((d) => d.nfhs.womenAnaemic))),
    stuntedUnder5: Math.round(avg(DISTRICTS.map((d) => d.nfhs.stuntedUnder5))),
    fullImmunization: Math.round(avg(DISTRICTS.map((d) => d.nfhs.fullImmunization))),
    improvedSanitation: Math.round(avg(DISTRICTS.map((d) => d.nfhs.improvedSanitation))),
    safeDrinkingWater: Math.round(avg(DISTRICTS.map((d) => d.nfhs.safeDrinkingWater))),
  },
  /** Chandrapur's weight inside Maharashtra's DMF programme (official). */
  shareOfMaharashtra: {
    sanctioned: Math.round((T.sanctioned / MH_STATE.sanctioned) * 1000) / 10,
    projects: Math.round((T.works / MH_STATE.projects) * 1000) / 10,
  },
};
// `collection` is not published per district — surface the Maharashtra total instead.
export const STATE_TOTALS = { ...T, collectionMaharashtra: MH_STATE.collection, coal: MH_STATE.coal, nonCoal: MH_STATE.majorNonCoal, minor: MH_STATE.minor };
export const COLLECTION_ANNUAL = SANCTION_LATEST_FY;

/** District spend by sector (₹ Cr) — OFFICIAL. */
export const SECTOR_TOTALS = SECTORS.map((s) => ({ sector: s.name, value: s.expenditure, sanctioned: s.sanctioned, works: s.works, hp: s.group === 'hp' }))
  .sort((a, b) => Number(b.hp) - Number(a.hp) || b.value - a.value);

/** Per-tier rollup for the three-view comparison. (`collection` here = sanctioned ₹ Cr.) */
export function tierRollup(t: Tier) {
  const ds = districtsByTier(t);
  return {
    tier: t, count: ds.length,
    collection: sum(ds.map((d) => d.cumulative)),
    utilised: sum(ds.map((d) => d.funds.utilised)),
    affectedHouseholds: sum(ds.map((d) => d.beneficiaries.affectedHouseholds)),
    antyodayaCovered: sum(ds.map((d) => d.beneficiaries.antyodayaCovered)),
    st: sum(ds.map((d) => d.beneficiaries.st)),
    sc: sum(ds.map((d) => d.beneficiaries.sc)),
    women: sum(ds.map((d) => d.beneficiaries.women)),
    works: sum(ds.map((d) => d.works.total)),
    perf: Math.round(avg(ds.map((d) => d.perf))),
    nfhsAnaemia: Math.round(avg(ds.map((d) => d.nfhs.childrenAnaemic))),
    nfhsDelivery: Math.round(avg(ds.map((d) => d.nfhs.institutionalDelivery))),
  };
}

export const SOURCE_SYSTEMS = [
  ['National DMF Portal', 'Project details · sector-wise expenditure · state & district status (source of every ₹ figure here)', 'Portal export / scheduled pull', 'Monthly', 'live'],
  ['Mahakhanij (Maharashtra Mining Dept)', 'Royalty & DMF contribution accrual · e-transit · dispatch', 'API (pull)', 'Daily', 'planned'],
  ['PFMS / e-Kosh', 'Sanction · release · advance · Utilisation Certificate', 'API + reconciliation', 'Daily', 'planned'],
  ['Mission Antyodaya', 'Village infrastructure & service-gap survey, beneficiary roll', 'Scheduled ETL', 'Annual', 'planned'],
  ['National Family Health Survey', 'District health & nutrition outcome indicators (NFHS-5 Chandrapur fact sheet)', 'Dataset import', 'Per round', 'planned'],
  ['Poshan Tracker', 'Nutrition — anaemia, growth, Anganwadi Centre delivery', 'API / extract', 'Monthly', 'planned'],
  ['UDISE+', 'Education — enrolment, attendance, learning', 'Scheduled ETL', 'Termly', 'planned'],
  ['HMIS', 'Health — deliveries, OPD, facility readiness', 'API / extract', 'Monthly', 'planned'],
] as const;

/** Real individual works — the largest projects on the national portal — for the four-gate tracker. */
export const WORKS: Work[] = TOP_PROJECTS.map(([id, district, village, name, sector, st, amount, spent, agency, fy]) => {
  const pctDone = amount ? Math.round((spent / amount) * 100) : 0;
  const base = { id, name, sector, district, village, agency, fy, amount, spent };
  if (st === 'Completed') return { ...base, dpr: 2, fund: 2, advance: 2, done: 2, progressPct: 100, status: 'Completed', rag: 'ok' } as Work;
  if (st === 'Cancelled') return { ...base, dpr: 2, fund: 0, advance: 0, done: 0, progressPct: 0, status: 'Cancelled', rag: 'bad' } as Work;
  if (st === 'Yet to Start') return { ...base, dpr: 2, fund: 1, advance: 0, done: 0, progressPct: 0, status: 'Yet to start', rag: 'warn' } as Work;
  return spent > 0
    ? { ...base, dpr: 2, fund: 2, advance: 2, done: 1, progressPct: pctDone, status: 'In progress', rag: 'warn' } as Work
    : { ...base, dpr: 2, fund: 2, advance: 1, done: 0, progressPct: 0, status: 'Advance pending', rag: 'bad' } as Work;
});

/** Representative grievances for the 30-day SLA tracker (ILLUSTRATIVE — wire to the grievance portal). */
export const GRIEVANCES: Grievance[] = [
  { id: 'GR-2041', subject: 'Hand-pump not working', sector: 'Drinking Water', district: 'Mul', ageDays: 4, status: 'Assigned', rag: 'ok' },
  { id: 'GR-2038', subject: 'ZP school building incomplete', sector: 'Education', district: 'Jiwati', ageDays: 19, status: 'In progress', rag: 'warn' },
  { id: 'GR-2033', subject: 'Water ATM idle', sector: 'Drinking Water', district: 'Chandrapur', ageDays: 27, status: 'SLA risk', rag: 'bad' },
  { id: 'GR-2025', subject: 'CC road quality complaint', sector: 'Physical Infrastructure', district: 'Brahmapuri', ageDays: 12, status: 'Site visit', rag: 'ok' },
  { id: 'GR-2019', subject: 'Water quality concern', sector: 'Drinking Water', district: 'Rajura', ageDays: 33, status: 'Overdue', rag: 'bad' },
  { id: 'GR-2008', subject: 'Dust pollution near mine road', sector: 'Environment & Pollution', district: 'Ballarpur', ageDays: 9, status: 'Routed', rag: 'ok' },
  { id: 'GR-1999', subject: 'Rural hospital staff shortage', sector: 'Health', district: 'Korpana', ageDays: 22, status: 'In progress', rag: 'warn' },
  { id: 'GR-1987', subject: 'Skill centre access for women SHG', sector: 'Skill Dev. & Livelihood', district: 'Warora', ageDays: 6, status: 'Assigned', rag: 'ok' },
];
