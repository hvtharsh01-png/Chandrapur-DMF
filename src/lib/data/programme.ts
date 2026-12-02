/** Chandrapur flagship interventions (REAL — themes aggregated from the national portal's project records)
 *  and Monitoring & Evaluation outcome indicators (ILLUSTRATIVE targets — set with the Trust). */

export interface Intervention {
  name: string; sector: string; what: string; ai: string;
  spend: number; // ₹ Cr sanctioned
  stats: [string, string][];
}
export const INTERVENTIONS: Intervention[] = [
  { name: 'Cancer care hospital', sector: 'Health', what: '100-bed hospital completed; 140-bed expansion ongoing (Chandrapur Cancer Care Foundation)', ai: 'Tele-oncology referrals & screening camps in mining-affected blocks', spend: 190.35, stats: [['Projects', '2'], ['Completed', '1'], ['Spent', '₹190 Cr']] },
  { name: 'Rural roads (CC / strengthening)', sector: 'Physical Infrastructure', what: 'Village approach roads & drains across all 15 blocks', ai: 'Geo-tagged progress photos + quality sampling alerts', spend: 687.47, stats: [['Projects', '3,531'], ['Largest theme', '33%'], ['Blocks', '15']] },
  { name: 'Safe drinking water', sector: 'Drinking Water', what: 'Centralised purification, piped & solar tap schemes, water ATMs', ai: 'IoT water-quality sensors, uptime alerts for RO / ATM units', spend: 172.94, stats: [['Projects', '1,276'], ['Completed', '90%'], ['Purification', '814']] },
  { name: 'Libraries & e-Abhyasika', sector: 'Education', what: 'Public libraries, e-learning set-ups and study rooms', ai: 'Usage analytics & digital-content recommendations', spend: 98.64, stats: [['Libraries', '122'], ['e-learning sites', '2,498'], ['Study halls', 'multiple']] },
  { name: 'Skill & livelihood (women SHG DBT)', sector: 'Skill Dev. & Livelihood', what: 'Implements, e-vehicles & community utility centres for women SHGs; bamboo & agri units', ai: 'Beneficiary-level DBT tracking, market-linkage analytics', spend: 294.43, stats: [['Projects', '234'], ['Completed', '56%'], ['Women Dev. Corp.', '₹45 Cr']] },
  { name: 'Medical equipment & hospital upgrades', sector: 'Health', what: 'MRI, modular OTs, labour rooms; sub-district & rural hospital upgrades to IPHS / NQAS', ai: 'Equipment-uptime monitoring, referral-load dashboards', spend: 281.34, stats: [['Health projects', '249'], ['Completed', '91%'], ['Spent', '₹388 Cr']] },
  { name: 'ZP model schools', sector: 'Education', what: 'Zilla Parishad schools upgraded as model schools; sports complexes & classrooms', ai: 'Adaptive learning, attendance & FLN tracking', spend: 274.18, stats: [['Education projects', '3,505'], ['Completed', '88%'], ['Sports infra', '205']] },
  { name: 'Sanitation & liquid-waste', sector: 'Sanitation', what: 'Prefabricated liquid-waste systems, drains, toilets, Ramala Lake revival', ai: 'Sewage-treatment monitoring and complaint routing', spend: 60.72, stats: [['Projects', '147'], ['Yet to start', '84'], ['Completed', '35']] },
];

export interface Outcome {
  indicator: string; sector: string; baseline: number; current: number; target: number;
  rag: 'ok' | 'warn' | 'bad';
  unit?: string;
}
export const OUTCOMES: Outcome[] = [
  { indicator: 'Children anaemic', sector: 'Nutrition', baseline: 62, current: 58, target: 45, rag: 'warn', unit: '%' },
  { indicator: 'Habitations with safe water', sector: 'Drinking Water', baseline: 74, current: 86, target: 95, rag: 'ok', unit: '%' },
  { indicator: 'Institutional deliveries', sector: 'Health', baseline: 90, current: 94, target: 98, rag: 'ok', unit: '%' },
  { indicator: 'Youth placed after skilling', sector: 'Livelihood', baseline: 0, current: 6, target: 15, rag: 'bad', unit: 'k' },
  { indicator: 'Schools with active e-learning', sector: 'Education', baseline: 0.4, current: 2.5, target: 3.5, rag: 'warn', unit: 'k' },
];

/** Flagship outcome — child anaemia, actual vs target path (% lower is better). ILLUSTRATIVE. */
export const ANAEMIA_TREND = {
  labels: ['2024', '2025', '2026', '2027 (t)'],
  actual: [62, 60, 58, null] as (number | null)[],
  targetPath: [62, 56, 50, 45],
};

/** Output (spend vs plan) vs outcome (achievement) by sector, % of target. ILLUSTRATIVE. */
export const OUTPUT_VS_OUTCOME: { sector: string; pct: number }[] = [
  { sector: 'Drinking Water', pct: 90 },
  { sector: 'Health', pct: 91 },
  { sector: 'Education', pct: 68 },
  { sector: 'Nutrition', pct: 66 },
  { sector: 'Livelihood', pct: 44 },
];

export const ME_KPIS = { onTrack: 58, lagging: 27, socialAudits: 96, agenciesRanked: 62 };
