/** Domain types for the District Mineral Foundation, Chandrapur MIS.
 *
 *  NOTE: the type is still called `District` (kept from the state portal this was forked from),
 *  but in this portal a "District" record is a BLOCK of Chandrapur district — the DMF district
 *  itself is the single roll-up (`STATE` in ./index). */

/** Block funding tier — a portal construct for comparing blocks (NOT a statutory tier).
 *  A = sanctioned > ₹100 Cr · B = ₹60–100 Cr · C = < ₹60 Cr. */
export type Tier = 'A' | 'B' | 'C';

export type Rag = 'ok' | 'warn' | 'bad' | 'na';

export interface FundFlow {
  collection: number;   // ₹ Cr — not published per block; mirrors sanctioned (kept for template compatibility)
  sanctioned: number;   // ₹ Cr, project cost sanctioned (official)
  released: number;     // ₹ Cr (derived)
  advancePaid: number;  // ₹ Cr (derived)
  utilised: number;     // ₹ Cr, amount spent till date (official)
  ucPending: number;    // ₹ Cr advance without UC (derived)
}

export interface WorksSummary {
  total: number;        // official
  completed: number;    // official
  scrapped: number;     // official (cancelled)
  inProgress: number;   // official (ongoing)
  notStarted: number;   // official (yet to start)
  delayed: number;      // official-derived: ongoing past the estimated duration the agency reported
}

export interface Beneficiaries {
  affectedHouseholds: number;   // derived (reached ÷ 4.6)
  antyodayaCovered: number;     // illustrative
  sc: number;                   // illustrative share
  st: number;                   // illustrative share
  women: number;                // illustrative share
  reached: number;              // official: Σ "No. of beneficiaries" reported on the portal
}

/** NFHS-5 style district indicators (%) — ILLUSTRATIVE placeholders, not NFHS-5 actuals. */
export interface Nfhs {
  institutionalDelivery: number;
  childrenAnaemic: number;     // 6–59 months
  womenAnaemic: number;        // 15–49 years
  stuntedUnder5: number;
  fullImmunization: number;    // 12–23 months
  improvedSanitation: number;
  safeDrinkingWater: number;
}

/** Compliance signals that CAN be computed from the national portal's project records. */
export interface Compliance {
  highPrioritySharePct: number;  // (d) % of sanctioned ₹ in high-priority sectors (≥70% floor)
  affectedAreaSpendPct: number;  // (d) % of sanctioned ₹ in directly-affected areas (≥70% floor)
  areaTaggedPct: number;         // % of projects carrying a Direct / Indirect tag
}

export interface District {
  id: string;
  name: string;
  nameMr: string;
  division: string;          // parent district label
  minerals: string[];
  annualCollection: number;  // ₹ Cr — unused per block (0)
  cumulative: number;        // ₹ Cr — SANCTIONED amount (the per-block headline figure)
  tier: Tier;
  funds: FundFlow;
  works: WorksSummary;
  sectorSpend: Record<string, number>; // ₹ Cr by sector (sanctioned)
  beneficiaries: Beneficiaries;
  nfhs: Nfhs;
  compliance: Compliance;
  perf: number;              // 0-100 delivery score (see districts.ts)
  grievOpen: number;
  grievSlaBreached: number;
  lat: number;
  lng: number;
}

/** One physical work / project, for the four-gate tracker. */
export interface Work {
  id: string;
  name: string;
  sector: string;
  district: string;          // block
  village?: string;
  agency?: string;
  fy?: string;
  amount: number;            // ₹ Cr sanctioned
  spent: number;             // ₹ Cr
  /** four gates: 2 = cleared, 1 = at this gate, 0 = not reached */
  dpr: 0 | 1 | 2;
  fund: 0 | 1 | 2;
  advance: 0 | 1 | 2;
  done: 0 | 1 | 2;
  progressPct: number;
  status: string;
  rag: Rag;
}

export interface Grievance {
  id: string;
  subject: string;
  sector: string;
  district: string;
  ageDays: number;
  status: string;
  rag: Rag;
}
