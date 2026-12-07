/**
 * OFFICIAL District Mineral Foundation, Chandrapur data — captured from the National DMF Portal (Ministry of Mines, GoI)
 * https://dmfindia.mines.gov.in  ·  State Wise Project Details → Maharashtra → Chandrapur
 * Snapshot: 2 Dec 2026 (portal "Last updated" 04/11/2026 for the district table).
 *
 * All 9,415 Chandrapur project records were pulled from the portal's project-details list and
 * aggregated by block (the portal's `block` field), sector, financial year, status and agency.
 * ₹ figures are in crore. Totals reconcile with the portal's own district row.
 *
 * NOT on the national portal (so not here): district-level DMF *collection*. Only the
 * Maharashtra state total is published — see MH_STATE below.
 */

/** The Chandrapur row of the portal's "District wise Project Details" table. */
export const DISTRICT_TOTALS = {
  works: 9415, sanctioned: 2058.17,
  notStarted: 530, notStartedAmt: 130.63,
  completed: 7268, completedAmt: 1208.28,
  inProgress: 1422, inProgressAmt: 676.77,
  scrapped: 195, scrappedAmt: 42.49,
  expenditure: 1311.60, // Σ amount spent on completed (1130.85) + ongoing (180.75) projects
  highPriorityAmt: 1311.37, otherPriorityAmt: 746.81,
  highPriorityWorks: 5491, otherPriorityWorks: 3924,
  directAmt: 1632.31, indirectAmt: 425.21, // by "area of intervention"
  directWorks: 6221, indirectWorks: 3192,
  beneficiaries: 1840247, // Σ "No. of beneficiaries" reported on projects (portal-reported, not de-duplicated)
  overdue: 280, overdueAmt: 148.72, // ongoing projects past their estimated duration (444 ongoing report a duration)
};

/** Maharashtra state context (National DMF Portal: DMF Collection / Allocation & Spent pages). */
export const MH_STATE = {
  districtsInState: 36, dmfSetUp: 35, notified: '01/09/2016',
  collection: 8135.16, coal: 4535.60, majorNonCoal: 1676.11, minor: 1923.45,
  projects: 26563, sanctioned: 5497.68, spent: 3465.99,
  completed: 17460, ongoing: 6618, notStarted: 1118, scrapped: 1367,
};
export const INDIA = { collection: 117793.78, projects: 439446, sanctioned: 98269.11, spent: 63696.57 };

/** Sector-wise works & funds (₹ Cr). group: hp = high-priority (≥70% target), other. */
export interface RealSector { name: string; group: 'hp' | 'other'; works: number; completed: number; scrapped: number; inProgress: number; notStarted: number; sanctioned: number; expenditure: number; pct: number }
const SEC: Omit<RealSector, 'pct'>[] = [
  { name: 'Drinking Water', group: 'hp', works: 1276, completed: 1142, inProgress: 115, notStarted: 11, scrapped: 8, sanctioned: 172.94, expenditure: 108.43 },
  { name: 'Environment & Pollution', group: 'hp', works: 72, completed: 53, inProgress: 5, notStarted: 14, scrapped: 0, sanctioned: 28.51, expenditure: 23.32 },
  { name: 'Health', group: 'hp', works: 249, completed: 226, inProgress: 18, notStarted: 5, scrapped: 0, sanctioned: 471.69, expenditure: 388.17 },
  { name: 'Education', group: 'hp', works: 3505, completed: 3096, inProgress: 191, notStarted: 82, scrapped: 136, sanctioned: 274.18, expenditure: 112.97 },
  { name: 'Skill Dev. & Livelihood', group: 'hp', works: 234, completed: 131, inProgress: 92, notStarted: 9, scrapped: 2, sanctioned: 294.43, expenditure: 199.44 },
  { name: 'Sanitation', group: 'hp', works: 147, completed: 35, inProgress: 27, notStarted: 84, scrapped: 1, sanctioned: 60.72, expenditure: 18.19 },
  { name: 'Aged & Disabled Welfare', group: 'hp', works: 7, completed: 7, inProgress: 0, notStarted: 0, scrapped: 0, sanctioned: 6.89, expenditure: 6.89 },
  { name: 'Agriculture', group: 'hp', works: 1, completed: 0, inProgress: 0, notStarted: 1, scrapped: 0, sanctioned: 2.01, expenditure: 0 },
  { name: 'Physical Infrastructure', group: 'other', works: 3753, completed: 2525, inProgress: 918, notStarted: 262, scrapped: 48, sanctioned: 715.78, expenditure: 434.26 },
  { name: 'Irrigation', group: 'other', works: 63, completed: 44, inProgress: 19, notStarted: 0, scrapped: 0, sanctioned: 17.82, expenditure: 14.60 },
  { name: 'Energy & Watershed', group: 'other', works: 104, completed: 9, inProgress: 37, notStarted: 58, scrapped: 0, sanctioned: 12.79, expenditure: 5.34 },
  { name: 'Other', group: 'other', works: 4, completed: 0, inProgress: 0, notStarted: 4, scrapped: 0, sanctioned: 0.42, expenditure: 0 },
];
export const SECTORS: RealSector[] = SEC.map((s) => ({ ...s, pct: (s.sanctioned / DISTRICT_TOTALS.sanctioned) * 100 }));

/** Financial-year-wise projects sanctioned (₹ Cr) — by the FY recorded on each project. */
export const YEARWISE: { year: string; amount: number; works: number; spent: number }[] = [
  { year: '2017-18', amount: 10.73, works: 11, spent: 5.42 },
  { year: '2018-19', amount: 314.93, works: 1072, spent: 271.42 },
  { year: '2019-20', amount: 192.10, works: 1237, spent: 168.39 },
  { year: '2020-21', amount: 196.88, works: 674, spent: 179.76 },
  { year: '2021-22', amount: 203.63, works: 1052, spent: 173.18 },
  { year: '2022-23', amount: 0, works: 0, spent: 0 }, // no projects recorded against FY 2022-23 on the portal
  { year: '2023-24', amount: 570.36, works: 3681, spent: 365.70 },
  { year: '2024-25', amount: 424.72, works: 1031, spent: 144.36 },
  { year: '2025-26', amount: 102.51, works: 425, spent: 3.18 },
  { year: '2026-27', amount: 42.31, works: 232, spent: 0.18 },
];
export const SANCTION_LATEST_FY = 102.51; // FY 2025-26 sanctioned so far

/** Implementing agencies (top by sanctioned ₹ Cr). [works, sanctioned, spent, completed, ongoing] */
export const AGENCIES: { name: string; works: number; sanctioned: number; spent: number; completed: number; ongoing: number }[] = ([
  ['Executive Engineer, Public Works Dept No.1, Chandrapur', 980, 222.75, 144.13, 711, 269],
  ["Chandrapur Cancer Care Foundation", 2, 190.35, 190.35, 1, 1],
  ['Chief Executive Officer, Zilla Parishad Chandrapur', 639, 152.52, 101.63, 576, 63],
  ['Executive Engineer, Public Works Dept, Nagbhid', 642, 135.48, 98.96, 507, 124],
  ['District Health Officer, ZP Chandrapur', 145, 94.34, 92.19, 142, 3],
  ['Executive Engineer, ZP Construction Dept', 795, 90.06, 76.00, 763, 0],
  ['Government Medical College & Hospital, Chandrapur', 33, 82.64, 80.49, 33, 0],
  ['Education Officer (Primary), ZP Chandrapur', 2146, 72.07, 29.95, 1952, 59],
  ['Executive Engineer, Rural Water Supply, ZP', 699, 69.65, 64.21, 699, 0],
  ['District Civil Surgeon, General Hospital', 37, 55.25, 37.31, 33, 4],
  ['Commissioner, Chandrapur City Municipal Corporation', 179, 52.17, 25.16, 81, 95],
  ['Executive Engineer, Public Works Dept No.2, Chandrapur', 237, 46.75, 22.08, 93, 136],
  ['District Surgeon, General Hospital', 7, 45.18, 13.05, 1, 6],
  ['Women Economic Development Corporation', 9, 45.01, 35.89, 8, 1],
] as [string, number, number, number, number, number][]).map(([name, works, sanctioned, spent, completed, ongoing]) => ({ name, works, sanctioned, spent, completed, ongoing }));

/** Major sub-sectors / intervention themes by sanctioned ₹ Cr: [label, sector, works, ₹ Cr]. */
export const THEMES: [string, string, number, number][] = [
  ['Roads (CC / strengthening)', 'Physical Infrastructure', 3531, 687.47],
  ['Cancer & tertiary health care', 'Health', 4, 190.35],
  ['Skill & livelihood support', 'Skill Dev. & Livelihood', 157, 235.2],
  ['Libraries & e-abhyasika', 'Education', 122, 81.61],
  ['Centralized water purification', 'Drinking Water', 814, 61.92],
  ['Vocational training buildings', 'Education', 76, 49.44],
  ['Water distribution networks', 'Drinking Water', 419, 90.39],
  ['Additional classrooms', 'Education', 266, 35.73],
  ['Waste & public cleaning', 'Sanitation', 70, 33.83],
  ['Sports infrastructure', 'Education', 205, 24.14],
  ['E-learning set-up', 'Education', 2498, 17.03],
  ['Drains & sewage treatment', 'Sanitation', 61, 17.26],
];

/**
 * Block-wise progress (15 blocks). Source: aggregation of the portal's 9,415 project records by `block`
 * (spelling variants merged: Bramhapuri→Brahmapuri, Bhadrawati→Bhadravati, Gondpipari→Gondpipri …).
 * 10 projects (₹33.71 Cr) carry no usable block tag on the portal → reported as "Not tagged".
 * sanctioned/expenditure/hpAmt/dirAmt/lateAmt in ₹ Cr.
 */
export interface RealBlock {
  id: string; name: string; nameMr: string; works: number; sanctioned: number; expenditure: number;
  completed: number; inProgress: number; notStarted: number; scrapped: number;
  hpWorks: number; hpAmt: number; dirWorks: number; dirAmt: number; overdue: number; overdueAmt: number; beneficiaries: number;
  lat: number; lng: number; // approx block HQ (for the map)
}
export const BLOCKS_RAW: RealBlock[] = [
  { id: 'chandrapur', name: 'Chandrapur', nameMr: 'चंद्रपूर', works: 1815, sanctioned: 811.23, expenditure: 559.12, completed: 1279, inProgress: 320, notStarted: 203, scrapped: 13, hpWorks: 1011, hpAmt: 674.28, dirWorks: 1583, dirAmt: 744.73, overdue: 48, overdueAmt: 91.24, beneficiaries: 357887, lat: 19.9615, lng: 79.2961 },
  { id: 'brahmapuri', name: 'Brahmapuri', nameMr: 'ब्रह्मपुरी', works: 633, sanctioned: 161.55, expenditure: 105.61, completed: 472, inProgress: 87, notStarted: 17, scrapped: 57, hpWorks: 383, hpAmt: 77.61, dirWorks: 356, dirAmt: 112.72, overdue: 15, overdueAmt: 3.85, beneficiaries: 110308, lat: 20.6086, lng: 79.8586 },
  { id: 'mul', name: 'Mul', nameMr: 'मूल', works: 721, sanctioned: 150.13, expenditure: 75.05, completed: 567, inProgress: 143, notStarted: 4, scrapped: 7, hpWorks: 375, hpAmt: 72.22, dirWorks: 426, dirAmt: 105.95, overdue: 33, overdueAmt: 9.11, beneficiaries: 135850, lat: 20.0667, lng: 79.6833 },
  { id: 'saoli', name: 'Saoli', nameMr: 'सावली', works: 881, sanctioned: 119.80, expenditure: 68.98, completed: 579, inProgress: 191, notStarted: 54, scrapped: 57, hpWorks: 445, hpAmt: 47.12, dirWorks: 492, dirAmt: 72.91, overdue: 35, overdueAmt: 5.46, beneficiaries: 163409, lat: 20.2500, lng: 79.9833 },
  { id: 'warora', name: 'Warora', nameMr: 'वरोरा', works: 973, sanctioned: 111.82, expenditure: 71.18, completed: 835, inProgress: 102, notStarted: 36, scrapped: 0, hpWorks: 591, hpAmt: 48.27, dirWorks: 670, dirAmt: 82.48, overdue: 23, overdueAmt: 4.03, beneficiaries: 194405, lat: 20.2300, lng: 79.0000 },
  { id: 'chimur', name: 'Chimur', nameMr: 'चिमूर', works: 561, sanctioned: 93.21, expenditure: 66.45, completed: 511, inProgress: 47, notStarted: 0, scrapped: 3, hpWorks: 360, hpAmt: 50.29, dirWorks: 315, dirAmt: 67.56, overdue: 14, overdueAmt: 5.15, beneficiaries: 98700, lat: 20.4833, lng: 79.3667 },
  { id: 'sindewahi', name: 'Sindewahi', nameMr: 'सिंदेवाही', works: 501, sanctioned: 85.79, expenditure: 53.90, completed: 385, inProgress: 62, notStarted: 29, scrapped: 25, hpWorks: 298, hpAmt: 47.08, dirWorks: 282, dirAmt: 57.01, overdue: 12, overdueAmt: 3.61, beneficiaries: 86068, lat: 20.2833, lng: 79.6667 },
  { id: 'bhadravati', name: 'Bhadravati', nameMr: 'भद्रावती', works: 532, sanctioned: 83.31, expenditure: 56.79, completed: 442, inProgress: 52, notStarted: 36, scrapped: 2, hpWorks: 280, hpAmt: 26.47, dirWorks: 345, dirAmt: 59.54, overdue: 17, overdueAmt: 4.40, beneficiaries: 116939, lat: 20.1167, lng: 79.1167 },
  { id: 'korpana', name: 'Korpana', nameMr: 'कोरपना', works: 421, sanctioned: 81.19, expenditure: 44.09, completed: 284, inProgress: 93, notStarted: 42, scrapped: 2, hpWorks: 261, hpAmt: 45.29, dirWorks: 292, dirAmt: 66.17, overdue: 11, overdueAmt: 2.70, beneficiaries: 103262, lat: 19.7167, lng: 79.1667 },
  { id: 'ballarpur', name: 'Ballarpur', nameMr: 'बल्लारपूर', works: 480, sanctioned: 76.37, expenditure: 40.34, completed: 420, inProgress: 54, notStarted: 4, scrapped: 2, hpWorks: 332, hpAmt: 59.55, dirWorks: 354, dirAmt: 69.53, overdue: 5, overdueAmt: 3.16, beneficiaries: 85675, lat: 19.8500, lng: 79.3500 },
  { id: 'pombhurna', name: 'Pombhurna', nameMr: 'पोंभुर्णा', works: 415, sanctioned: 57.98, expenditure: 41.16, completed: 361, inProgress: 50, notStarted: 2, scrapped: 2, hpWorks: 235, hpAmt: 27.79, dirWorks: 215, dirAmt: 39.92, overdue: 20, overdueAmt: 4.22, beneficiaries: 73895, lat: 19.8500, lng: 79.6167 },
  { id: 'rajura', name: 'Rajura', nameMr: 'राजुरा', works: 470, sanctioned: 58.25, expenditure: 32.93, completed: 349, inProgress: 58, notStarted: 61, scrapped: 2, hpWorks: 323, hpAmt: 30.28, dirWorks: 316, dirAmt: 42.41, overdue: 23, overdueAmt: 6.57, beneficiaries: 116014, lat: 19.7833, lng: 79.3667 },
  { id: 'nagbhid', name: 'Nagbhid', nameMr: 'नागभीड', works: 364, sanctioned: 53.01, expenditure: 39.53, completed: 311, inProgress: 26, notStarted: 12, scrapped: 15, hpWorks: 202, hpAmt: 25.45, dirWorks: 183, dirAmt: 36.24, overdue: 7, overdueAmt: 2.54, beneficiaries: 58963, lat: 20.5833, lng: 79.5500 },
  { id: 'gondpipri', name: 'Gondpipri', nameMr: 'गोंडपिपरी', works: 333, sanctioned: 43.95, expenditure: 25.92, completed: 257, inProgress: 60, notStarted: 8, scrapped: 8, hpWorks: 208, hpAmt: 25.58, dirWorks: 219, dirAmt: 31.25, overdue: 0, overdueAmt: 0, beneficiaries: 59104, lat: 19.9500, lng: 79.8333 },
  { id: 'jiwati', name: 'Jiwati', nameMr: 'जिवती', works: 305, sanctioned: 36.87, expenditure: 19.64, completed: 212, inProgress: 72, notStarted: 21, scrapped: 0, hpWorks: 179, hpAmt: 20.82, dirWorks: 165, dirAmt: 22.25, overdue: 17, overdueAmt: 2.70, beneficiaries: 76434, lat: 19.6333, lng: 79.0333 },
];
export const NOT_TAGGED = { works: 10, sanctioned: 33.71, expenditure: 10.90 };

/** Largest projects on the portal (₹ Cr). [portalId, block, village, name, sector, status, sanctioned, spent, agency, FY, area] */
export const TOP_PROJECTS: [string, string, string, string, string, 'Completed' | 'Ongoing' | 'Yet to Start' | 'Cancelled', number, number, string, string, string][] = [
  ['2704734355HP031819016973', 'Chandrapur', 'Chandrapur', 'Construction of a new 100-bed cancer hospital', 'Health', 'Completed', 113, 113, 'Chandrapur Cancer Care Foundation', '2018-19', 'Direct'],
  ['2704734355HP032324012413', 'Chandrapur', 'Chandrapur', 'New 140-bed cancer hospital (additional 40 beds)', 'Health', 'Ongoing', 77.35, 77.35, 'Chandrapur Cancer Care Foundation', '2023-24', 'Direct'],
  ['2704734355HP071920016443', 'Chandrapur', 'Chandrapur', 'Centre for Invention, Innovation & Training (CIIT)', 'Skill Dev. & Livelihood', 'Completed', 40.91, 40.91, 'Govt. Medical College & Hospital', '2019-20', 'Direct'],
  ['2704734360HP042425017021', 'Mul', 'Chandrapur', 'Modernisation of Government Library building', 'Education', 'Ongoing', 14.90, 2.98, 'District Library Officer', '2024-25', 'Direct'],
  ['2704734355HP072425017265', 'Chandrapur', 'Chandrapur', 'Online RTS & 24 other services — support & maintenance (1 yr)', 'Skill Dev. & Livelihood', 'Completed', 14.16, 14.16, 'Municipal Administration Branch', '2024-25', 'Direct'],
  ['2704730000HP072122016834', 'Brahmapuri', 'Brahmapuri', 'Community utility centre — yarn & woollen carpet training for employment', 'Skill Dev. & Livelihood', 'Completed', 13.55, 12.84, 'Women Economic Development Corporation', '2021-22', 'Direct'],
  ['2704734355HP072021016747', 'Chandrapur', 'Chandrapur', 'Improved agricultural implements (reaper machines) for farmer producer companies', 'Skill Dev. & Livelihood', 'Completed', 13.55, 13.55, 'District Agricultural Development Officer', '2020-21', 'Direct'],
  ['2704734355HP072122016836', 'Chandrapur', 'Chandrapur', 'Agricultural implements bank (DBT) for women SHGs', 'Skill Dev. & Livelihood', 'Ongoing', 11.97, 3.59, 'Women Economic Development Corporation', '2021-22', 'Direct'],
  ['2704730000HP032425017009', 'Chandrapur', 'Chandrapur', 'Equipment for government medical colleges & hospitals', 'Health', 'Ongoing', 11.81, 0, 'Dean, Govt. Medical College & Hospital', '2024-25', 'Indirect'],
  ['2704734355HP072425017176', 'Chandrapur', 'Morwa', 'Construction of hangar at Morwa Airport', 'Skill Dev. & Livelihood', 'Ongoing', 11.23, 0, 'Executive Engineer, PWD', '2024-25', 'Direct'],
  ['2704730000HP032425017005', 'Chimur', 'Bhisi', '30-bed Rural Hospital at Bhisi, Chimur — building construction', 'Health', 'Ongoing', 10.00, 2.00, 'District Surgeon, General Hospital', '2024-25', 'Direct'],
  ['2704734355OP012425017192', 'Chandrapur', 'Chandrapur', 'ODR-17 road: Nimni–Bakhardi–Nokari–Nanda–Dhamangaon–Injapur–Piparda', 'Physical Infrastructure', 'Ongoing', 9.75, 1.95, 'Executive Engineer, PWD', '2024-25', 'Direct'],
  ['2704734366HP032425017002', 'Warora', 'Warora', 'Upgrade of Sub-District Hospital to IPHS & NQAS norms, Warora', 'Health', 'Ongoing', 9.36, 1.87, 'District Surgeon, General Hospital', '2024-25', 'Direct'],
  ['2704734355HP082324014784', 'Chandrapur', 'Chandrapur', 'Revival of Ramala Lake — sewage treatment support', 'Sanitation', 'Ongoing', 9.30, 7.44, 'Chandrapur City Municipal Corporation', '2023-24', 'Indirect'],
  ['2704734359HP031819015540', 'Korpana', 'Nanda Phata', 'Primary Health Centre at Nanda Phata', 'Health', 'Completed', 8.99, 7.75, 'District Health Officer, ZP', '2018-19', 'Direct'],
  ['2704734355HP011819016921', 'Chandrapur', 'Urja Nagar', 'Urja Nagar water supply scheme', 'Drinking Water', 'Completed', 8.78, 7.08, 'Maharashtra Jeevan Pradhikaran', '2018-19', 'Direct'],
  ['2704734355HP081819010379', 'Chandrapur', 'Chandrapur', 'Rebuilding dilapidated toilets in the district', 'Sanitation', 'Cancelled', 8.60, 0, 'Deputy CEO, ZP', '2018-19', 'Indirect'],
  ['2704734355HP032122015539', 'Chandrapur', 'Chandrapur', '3-Tesla MRI machine', 'Health', 'Completed', 8.43, 8.43, 'Govt. Medical College & Hospital', '2021-22', 'Direct'],
  ['2704730000HP011819014849', 'Brahmapuri', 'Nahori-Dighori', 'Nahori-Dighori to Brahmapuri regional water supply scheme', 'Drinking Water', 'Completed', 8.18, 8.10, 'Executive Engineer, Rural Water Supply', '2018-19', 'Indirect'],
  ['2704734353OP011920011570', 'Bhadravati', 'Chiradevi', 'Paving & strengthening of rural road at Chiradevi', 'Physical Infrastructure', 'Completed', 8.00, 7.93, 'Executive Engineer, PWD No.1', '2019-20', 'Direct'],
  ['2704734355HP042425017193', 'Chandrapur', 'Chandrapur', 'Modernisation & beautification of Jubilee High School', 'Education', 'Ongoing', 8.00, 0, 'Executive Engineer, PWD', '2024-25', 'Direct'],
  ['2704734355HP072021016832', 'Chandrapur', 'Chandrapur', 'Tractors & implements for women Self-Help Groups', 'Skill Dev. & Livelihood', 'Completed', 7.75, 7.75, 'Women Economic Development Corporation', '2020-21', 'Direct'],
  ['2704730000HP042021016811', 'Brahmapuri', 'Brahmapuri', 'Taluka Sports Complex, Brahmapuri', 'Education', 'Completed', 6.98, 6.98, 'District Sports Officer', '2020-21', 'Direct'],
  ['2704734355HP011819016931', 'Chandrapur', 'Chandrapur', '90 ARO water ATM machines', 'Drinking Water', 'Cancelled', 6.49, 0, 'Maharashtra Jeevan Pradhikaran', '2018-19', 'Direct'],
  ['2704734355HP032425017003', 'Chandrapur', 'Chandrapur', 'District Disability Rehabilitation Centre (DDRC) at TB Hospital premises', 'Health', 'Ongoing', 6.38, 0, 'District Surgeon, General Hospital', '2024-25', 'Direct'],
  ['2704734359HP032425017001', 'Korpana', 'Korpana', 'Rural Hospital upgrade (IPHS & NQAS) at Gadchandur', 'Health', 'Ongoing', 6.31, 1.26, 'District Surgeon, General Hospital', '2024-25', 'Direct'],
  ['2704734365HP042021016812', 'Sindewahi', 'Sindewahi', 'Taluka Sports Complex, Sindewahi', 'Education', 'Completed', 5.57, 5.57, 'District Sports Officer', '2020-21', 'Direct'],
  ['2704734352HP042627017720', 'Ballarpur', 'Ballarpur', 'CC approach road to ITI Ballarpur from NH-930D', 'Education', 'Yet to Start', 5.25, 0, 'Executive Engineer, PWD', '2026-27', 'Direct'],
  ['2704734355HP042526017731', 'Chandrapur', 'Chandrapur', 'Portable container study rooms', 'Education', 'Yet to Start', 5.17, 0, 'Education Officer (Primary), ZP', '2025-26', 'Direct'],
  ['2704734363HP042324014709', 'Rajura', 'Vihirgaon', 'Zilla Parishad schools made model schools', 'Education', 'Ongoing', 4.41, 2.40, 'Education Officer (Primary), ZP', '2023-24', 'Indirect'],
  ['2704734355HP032627017721', 'Chandrapur', 'Chandrapur', 'Ophthalmic Modular Operation Theatre (turnkey)', 'Health', 'Yet to Start', 4.68, 0, 'Dean, Govt. Medical College & Hospital', '2026-27', 'Direct'],
  ['2704734355HP032627017722', 'Chandrapur', 'Chandrapur', 'Upgrade of Labour Room on turnkey basis', 'Health', 'Yet to Start', 4.00, 0, 'Dean, Govt. Medical College & Hospital', '2026-27', 'Direct'],
  ['2704734358HP042324014710', 'Jiwati', 'Shengaon', 'Zilla Parishad schools made model schools', 'Education', 'Ongoing', 3.49, 0.61, 'Education Officer (Primary), ZP', '2023-24', 'Direct'],
  ['2704734352HP012324012600', 'Ballarpur', 'Ballarpur', 'Ballarpur regional water supply — solar-powered tap water scheme', 'Drinking Water', 'Ongoing', 3.55, 0.70, 'Executive Engineer, Rural Water Supply', '2023-24', 'Direct'],
  ['2704734360HP012324012599', 'Mul', 'Mul', 'Regional water supply — solar-powered tap water scheme', 'Drinking Water', 'Ongoing', 2.82, 0.56, 'Executive Engineer, Rural Water Supply', '2023-24', 'Direct'],
  ['2704734366HP041920016442', 'Warora', 'Warora', 'e-Library at Warora under Nagar Parishad', 'Education', 'Completed', 3.66, 3.66, 'Chief Officer, Warora', '2019-20', 'Direct'],
  ['2704734361HP041920016717', 'Nagbhid', 'Nagbhid', 'Taluka-level stadium under Nagbhid Nagar Parishad', 'Education', 'Completed', 4.00, 3.68, 'Executive Engineer, PWD Nagbhid', '2019-20', 'Direct'],
  ['2704734356HP072425009611', 'Chimur', 'Shankarpur', 'Yuva Prashikshan Kendra building, Shankarpur', 'Skill Dev. & Livelihood', 'Completed', 3.00, 3.00, 'Executive Engineer (Works), ZP', '2024-25', 'Direct'],
  ['2704734362HP011819016861', 'Pombhurna', 'Pombhurna', 'Replacement of vertical water line, Pombhurna', 'Drinking Water', 'Completed', 5.55, 5.55, 'Chief Officer, Municipal Council', '2018-19', 'Direct'],
];
