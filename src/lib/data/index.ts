import { buildBlocks } from './districts';
import { DISTRICT_TOTALS, MH_STATE, INDIA, YEARWISE, SECTORS as ALL_SECTORS, AGENCIES as ALL_AGENCIES, THEMES as ALL_THEMES, SANCTION_LATEST_FY, TOP_PROJECTS, BLOCKS_RAW, NOT_TAGGED as ALL_NOT_TAGGED, type RealBlock, type RealSector } from './real';
import byYear from './by-year.json';
import type { District, Work, Grievance } from './types';

export * from './types';
export * from './compliance';
export { DISTRICT_TOTALS, MH_STATE, INDIA, YEARWISE, SANCTION_LATEST_FY };

/** DMF funds collected by the District Mineral Foundation, Chandrapur (₹ Cr, cumulative).
 *  Supplied by the Foundation — the National DMF Portal does not publish a district-level figure,
 *  and no year-wise split was provided. */
export const FUNDS_COLLECTED = 2500;

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const avg = (xs: number[]) => (xs.length ? sum(xs) / xs.length : 0);
const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

type ProjectTuple = (typeof TOP_PROJECTS)[number];
interface Source {
  district: typeof DISTRICT_TOTALS;
  blocks: RealBlock[];
  notTagged: typeof ALL_NOT_TAGGED;
  sectors: Omit<RealSector, 'pct'>[];
  agencies: typeof ALL_AGENCIES;
  themes: typeof ALL_THEMES;
  top: ProjectTuple[];
}

/** Financial years that have projects on the portal, newest first (2022-23 has none). */
export const FY_OPTIONS: string[] = Object.keys(byYear).sort().reverse();

function sourceFor(fy: string): Source {
  if (fy === 'all') {
    return { district: DISTRICT_TOTALS, blocks: BLOCKS_RAW, notTagged: ALL_NOT_TAGGED, sectors: ALL_SECTORS, agencies: ALL_AGENCIES, themes: ALL_THEMES, top: TOP_PROJECTS };
  }
  const y = (byYear as any)[fy];
  const meta = new Map(BLOCKS_RAW.map((b) => [b.id, b]));
  const blocks: RealBlock[] = (y.blocks as any[]).filter((b) => meta.has(b.id)).map((b) => {
    const m = meta.get(b.id)!;
    return { ...b, name: m.name, nameMr: m.nameMr, lat: m.lat, lng: m.lng };
  });
  return { district: y.district, blocks, notTagged: y.notTagged, sectors: y.sectors, agencies: y.agencies, themes: y.themes, top: y.top };
}

function toWork([id, district, village, name, sector, st, amount, spent, agency, fy]: ProjectTuple): Work {
  const pctDone = amount ? Math.round((spent / amount) * 100) : 0;
  const base = { id, name, sector, district, village, agency, fy, amount, spent };
  if (st === 'Completed') return { ...base, dpr: 2, fund: 2, advance: 2, done: 2, progressPct: 100, status: 'Completed', rag: 'ok' };
  if (st === 'Cancelled') return { ...base, dpr: 2, fund: 0, advance: 0, done: 0, progressPct: 0, status: 'Cancelled', rag: 'bad' };
  if (st === 'Yet to Start') return { ...base, dpr: 2, fund: 1, advance: 0, done: 0, progressPct: 0, status: 'Yet to start', rag: 'warn' };
  return spent > 0
    ? { ...base, dpr: 2, fund: 2, advance: 2, done: 1, progressPct: pctDone, status: 'In progress', rag: 'warn' }
    : { ...base, dpr: 2, fund: 2, advance: 1, done: 0, progressPct: 0, status: 'Advance pending', rag: 'bad' };
}

function makeDataset(fy: string) {
  const src = sourceFor(fy);
  const T = src.district;
  const DISTRICTS: District[] = buildBlocks(src.blocks, src.sectors, T.sanctioned);
  const SECTORS: RealSector[] = src.sectors.map((s) => ({ ...s, pct: T.sanctioned ? (s.sanctioned / T.sanctioned) * 100 : 0 }));
  const SECTOR_TOTALS = SECTORS.map((s) => ({ sector: s.name, value: s.expenditure, sanctioned: s.sanctioned, works: s.works, hp: s.group === 'hp' }))
    .sort((a, b) => Number(b.hp) - Number(a.hp) || b.value - a.value);

  /** District roll-up (kept under the name `STATE` for template compatibility). */
  const STATE = {
    blocks: DISTRICTS.length,
    districts: DISTRICTS.length,
    annualCollection: SANCTION_LATEST_FY,
    cumulative: T.sanctioned,
    funds: {
      collection: FUNDS_COLLECTED,
      sanctioned: T.sanctioned,
      released: sum(DISTRICTS.map((d) => d.funds.released)),
      advancePaid: sum(DISTRICTS.map((d) => d.funds.advancePaid)),
      utilised: T.expenditure,
      ucPending: sum(DISTRICTS.map((d) => d.funds.ucPending)),
    },
    works: { total: T.works, completed: T.completed, scrapped: T.scrapped, inProgress: T.inProgress, notStarted: T.notStarted, delayed: T.overdue },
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
    hpShare: pctOf(T.highPriorityAmt, T.sanctioned),
    affectedAreaShare: pctOf(T.directAmt, T.sanctioned),
    nfhs: {
      institutionalDelivery: Math.round(avg(DISTRICTS.map((d) => d.nfhs.institutionalDelivery))),
      childrenAnaemic: Math.round(avg(DISTRICTS.map((d) => d.nfhs.childrenAnaemic))),
      womenAnaemic: Math.round(avg(DISTRICTS.map((d) => d.nfhs.womenAnaemic))),
      stuntedUnder5: Math.round(avg(DISTRICTS.map((d) => d.nfhs.stuntedUnder5))),
      fullImmunization: Math.round(avg(DISTRICTS.map((d) => d.nfhs.fullImmunization))),
      improvedSanitation: Math.round(avg(DISTRICTS.map((d) => d.nfhs.improvedSanitation))),
      safeDrinkingWater: Math.round(avg(DISTRICTS.map((d) => d.nfhs.safeDrinkingWater))),
    },
    shareOfMaharashtra: {
      sanctioned: Math.round((T.sanctioned / MH_STATE.sanctioned) * 1000) / 10,
      projects: Math.round((T.works / MH_STATE.projects) * 1000) / 10,
    },
  };

  return {
    fy,
    label: fy === 'all' ? 'All years' : `FY ${fy}`,
    DISTRICTS,
    STATE,
    DISTRICT_TOTALS: T,
    SECTORS,
    SECTOR_TOTALS,
    AGENCIES: src.agencies,
    THEMES: src.themes,
    NOT_TAGGED: src.notTagged,
    WORKS: src.top.map(toWork),
  };
}
export type Dataset = ReturnType<typeof makeDataset>;

const cache = new Map<string, Dataset>();
/** Everything the pages show, for all years or one financial year. */
export function getData(fy: string = 'all'): Dataset {
  const key = fy !== 'all' && !FY_OPTIONS.includes(fy) ? 'all' : fy;
  let d = cache.get(key);
  if (!d) { d = makeDataset(key); cache.set(key, d); }
  return d;
}

/* All-years values, for parts of the app the year filter does not apply to. */
const ALL = getData('all');
export const { DISTRICTS, STATE, SECTORS, SECTOR_TOTALS, AGENCIES, THEMES, NOT_TAGGED, WORKS } = ALL;
export const byId = (id: string): District | undefined => DISTRICTS.find((d) => d.id === id);

export const SOURCE_SYSTEMS = [
  ['National DMF Portal', 'Project details · sector-wise expenditure · state & district status', 'Portal export / scheduled pull', 'Monthly', 'live'],
  ['Mahakhanij (Maharashtra Mining Dept)', 'Royalty & DMF contribution accrual · e-transit · dispatch', 'API (pull)', 'Daily', 'planned'],
  ['PFMS / e-Kosh', 'Sanction · release · advance · Utilisation Certificate', 'API + reconciliation', 'Daily', 'planned'],
  ['Mission Antyodaya', 'Village infrastructure & service-gap survey, beneficiary roll', 'Scheduled ETL', 'Annual', 'planned'],
  ['National Family Health Survey', 'District health & nutrition outcome indicators', 'Dataset import', 'Per round', 'planned'],
  ['Poshan Tracker', 'Nutrition — anaemia, growth, Anganwadi Centre delivery', 'API / extract', 'Monthly', 'planned'],
  ['UDISE+', 'Education — enrolment, attendance, learning', 'Scheduled ETL', 'Termly', 'planned'],
  ['HMIS', 'Health — deliveries, OPD, facility readiness', 'API / extract', 'Monthly', 'planned'],
] as const;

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
