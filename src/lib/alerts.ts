import { DISTRICTS, STATE } from './data';

export interface Alert { rag: 'bad' | 'warn'; title: string; sub: string; href: string }

/** Alerts derived from the real portal data — shown in the header bell. */
export function getAlerts(): Alert[] {
  const alerts: Alert[] = [];
  if (STATE.hpShare < 70) alerts.push({ rag: 'bad', title: `High-priority share is ${STATE.hpShare}% — below the 70% floor`, sub: 'District Mineral Foundation, Chandrapur · rebalance the 70 / 30 split', href: '/compliance' });
  const hpGap = DISTRICTS.filter((d) => d.compliance.highPrioritySharePct < 60).sort((a, b) => a.compliance.highPrioritySharePct - b.compliance.highPrioritySharePct)[0];
  if (hpGap) alerts.push({ rag: 'warn', title: `High-priority spend only ${hpGap.compliance.highPrioritySharePct}% in ${hpGap.name}`, sub: `${hpGap.name} block · lowest in the district`, href: '/districts' });
  if (STATE.works.delayed > 0) alerts.push({ rag: 'bad', title: `${STATE.works.delayed} ongoing projects past their estimated duration`, sub: 'Ongoing works that have overrun the agency-reported timeline', href: '/works' });
  if (STATE.works.notStarted > 0) alerts.push({ rag: 'warn', title: `${STATE.works.notStarted} sanctioned projects yet to start`, sub: 'Sanctioned but no work begun — chase the implementing agencies', href: '/works' });
  const slow = [...DISTRICTS].sort((a, b) => a.funds.utilised / a.funds.sanctioned - b.funds.utilised / b.funds.sanctioned)[0];
  if (slow) alerts.push({ rag: 'warn', title: `Lowest utilisation: ${Math.round((slow.funds.utilised / slow.funds.sanctioned) * 100)}% in ${slow.name}`, sub: `${slow.name} block · spend vs sanctioned`, href: '/funds' });
  if (STATE.grievSlaBreached > 0) alerts.push({ rag: 'bad', title: `${STATE.grievSlaBreached} grievances past the 30-day Service-Level Agreement`, sub: 'Across Chandrapur blocks (illustrative)', href: '/compliance' });
  return alerts;
}

export const avgCompliance = (): number => Math.round(DISTRICTS.reduce((s, d) => s + d.perf, 0) / DISTRICTS.length);
