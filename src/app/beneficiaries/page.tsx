'use client';
import * as React from 'react';
import { DISTRICTS, TIER_ORDER, tierRollup, type Tier, type District } from '@/lib/data';
import { C } from '@/lib/theme';
import { compact, pct } from '@/lib/format';
import { Card, Segmented, Donut } from '@/components/ui';
import { Kpi, KpiNum, TierBadge } from '@/components/kit';
import { Icon } from '@/lib/icons';
import { HighchartsCard } from '@/components/charts/HighchartsCard';
import { columns } from '@/lib/charts';

const VIEW_OPTS = [
  { value: 'antyodaya' as const, label: 'Antyodaya', icon: 'users' },
  { value: 'nfhs' as const, label: 'National Family Health Survey', icon: 'health' },
];
const TIER_OPTS = [
  { value: 'all' as const, label: 'All tiers' },
  { value: 'A' as const, label: 'Tier A' },
  { value: 'B' as const, label: 'Tier B' },
  { value: 'C' as const, label: 'Tier C' },
];

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
const nfhsAvg = (ds: District[]) => ({
  institutionalDelivery: avg(ds.map((d) => d.nfhs.institutionalDelivery)),
  childrenAnaemic: avg(ds.map((d) => d.nfhs.childrenAnaemic)),
  womenAnaemic: avg(ds.map((d) => d.nfhs.womenAnaemic)),
  stuntedUnder5: avg(ds.map((d) => d.nfhs.stuntedUnder5)),
  fullImmunization: avg(ds.map((d) => d.nfhs.fullImmunization)),
  improvedSanitation: avg(ds.map((d) => d.nfhs.improvedSanitation)),
  safeDrinkingWater: avg(ds.map((d) => d.nfhs.safeDrinkingWater)),
});

export default function BeneficiariesPage() {
  const [view, setView] = React.useState<'antyodaya' | 'nfhs'>('antyodaya');
  const [tier, setTier] = React.useState<'all' | Tier>('all');
  const ds = tier === 'all' ? DISTRICTS : DISTRICTS.filter((d) => d.tier === tier);

  const b = {
    affectedHouseholds: ds.reduce((s, d) => s + d.beneficiaries.affectedHouseholds, 0),
    antyodayaCovered: ds.reduce((s, d) => s + d.beneficiaries.antyodayaCovered, 0),
    sc: ds.reduce((s, d) => s + d.beneficiaries.sc, 0),
    st: ds.reduce((s, d) => s + d.beneficiaries.st, 0),
    women: ds.reduce((s, d) => s + d.beneficiaries.women, 0),
    reached: ds.reduce((s, d) => s + d.beneficiaries.reached, 0),
  };
  const other = Math.max(0, b.reached - b.st - b.sc);
  const coverage = pct(b.antyodayaCovered, b.affectedHouseholds);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented options={VIEW_OPTS} value={view} onChange={setView} />
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted">Segment by funding tier:</span>
          <Segmented options={TIER_OPTS} value={tier} onChange={setTier} />
        </div>
      </div>

      {view === 'antyodaya' ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label="Affected households" tone="ink" icon="users" value={<KpiNum n={b.affectedHouseholds} format={compact} />} sub="directly + indirectly" />
            <Kpi label="On Antyodaya roll" tone="gold" value={<KpiNum n={b.antyodayaCovered} format={compact} />} sub={`${coverage}% coverage`} />
            <Kpi label="Scheduled Tribe individuals" tone="green" value={<KpiNum n={b.st} format={compact} />} sub={`${pct(b.st, b.reached)}% of reached`} />
            <Kpi label="Scheduled Caste individuals" tone="blue" value={<KpiNum n={b.sc} format={compact} />} sub={`${pct(b.sc, b.reached)}% of reached`} />
            <Kpi label="Women" tone="amber" value={<KpiNum n={b.women} format={compact} />} sub={`${pct(b.women, b.reached)}% of reached`} />
            <Kpi label="Total reached" tone="ink" value={<KpiNum n={b.reached} format={compact} />} sub="individuals" />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.4fr]">
            <Card className="p-5">
              <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Social composition</div>
              <div className="mt-3 flex items-center gap-5">
                <Donut size={170} thickness={26}
                  segments={[{ name: 'Scheduled Tribe', value: b.st, color: C.green }, { name: 'Scheduled Caste', value: b.sc, color: C.blue }, { name: 'Other', value: other, color: '#C4C7D0' }]}
                  center={<div><div className="font-display text-[20px] font-bold text-ink">{compact(b.reached)}</div><div className="text-[10px] text-muted">reached</div></div>} />
                <div className="space-y-2 text-[12px]">
                  {[['Scheduled Tribe', b.st, C.green], ['Scheduled Caste', b.sc, C.blue], ['Other', other, '#C4C7D0']].map(([l, v, c]) => (
                    <div key={l as string} className="flex items-center gap-2"><span className="h-3 w-3 rounded" style={{ background: c as string }} /><span className="font-medium text-ink">{l}</span><span className="tabular-nums text-muted">{compact(v as number)} · {pct(v as number, b.reached)}%</span></div>
                  ))}
                  <div className="border-t border-line pt-2 text-[11px] text-muted">Women (cross-cutting): <b className="text-ink">{compact(b.women)}</b></div>
                </div>
              </div>
            </Card>

            <HighchartsCard title="Antyodaya coverage by funding tier" subtitle="Affected vs covered households — the three views" height={260}
              options={columns(TIER_ORDER.map((t) => `Tier ${t}`), [
                { name: 'Affected households', data: TIER_ORDER.map((t) => tierRollup(t).affectedHouseholds), color: '#C4C7D0' },
                { name: 'On Antyodaya roll', data: TIER_ORDER.map((t) => tierRollup(t).antyodayaCovered), color: C.gold },
              ])} />
          </div>

          <Card className="overflow-hidden">
            <div className="px-5 pb-2 pt-4 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Beneficiary coverage by block</div>
            <div className="overflow-x-auto">
              <table className="w-full text-[12.5px]">
                <thead>
                  <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                    <th className="px-5 py-2 text-left font-semibold">Block</th>
                    <th className="px-3 py-2 text-center font-semibold">Tier</th>
                    <th className="px-3 py-2 text-right font-semibold">Affected households</th>
                    <th className="px-3 py-2 text-right font-semibold">Antyodaya households</th>
                    <th className="px-3 py-2 text-right font-semibold">Scheduled Tribe %</th>
                    <th className="px-5 py-2 text-right font-semibold">Coverage</th>
                  </tr>
                </thead>
                <tbody>
                  {ds.map((d) => {
                    const cov = pct(d.beneficiaries.antyodayaCovered, d.beneficiaries.affectedHouseholds);
                    return (
                      <tr key={d.id} className="border-b border-line/70 last:border-0 hover:bg-bg">
                        <td className="px-5 py-2.5 font-medium text-ink">{d.name}</td>
                        <td className="px-3 py-2.5 text-center"><TierBadge tier={d.tier} /></td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{compact(d.beneficiaries.affectedHouseholds)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{compact(d.beneficiaries.antyodayaCovered)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{pct(d.beneficiaries.st, d.beneficiaries.reached)}%</td>
                        <td className="px-5 py-2.5 text-right">
                          <div className="ml-auto flex w-28 items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/[0.07]"><div style={{ width: `${cov}%`, background: cov >= 60 ? C.green : cov >= 40 ? C.amber : C.red }} className="h-full" /></div>
                            <span className="w-9 text-right text-[11px] tabular-nums text-muted">{cov}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 text-[11px] text-muted"><Icon name="link" size={12} className="mr-1 inline" /> Total reached is <b className="text-ink">portal-reported (official)</b>. Affected households, Antyodaya coverage and social-group shares are <b className="text-ink">illustrative placeholders</b> — link <b className="text-ink">Mission Antyodaya</b> to replace them.</div>
          </Card>
        </>
      ) : (
        <NfhsView ds={ds} tier={tier} />
      )}
    </div>
  );
}

function NfhsView({ ds, tier }: { ds: District[]; tier: 'all' | Tier }) {
  const a = nfhsAvg(ds);
  const byTier = TIER_ORDER.map((t) => ({ t, n: nfhsAvg(DISTRICTS.filter((d) => d.tier === t)) }));
  const goodHigh = (v: number, g = 80, w = 65) => (v >= g ? 'ok' : v >= w ? 'warn' : 'bad');
  const goodLow = (v: number, g = 40, w = 55) => (v <= g ? 'ok' : v <= w ? 'warn' : 'bad');

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Institutional delivery" tone={goodHigh(a.institutionalDelivery) === 'ok' ? 'green' : goodHigh(a.institutionalDelivery) === 'warn' ? 'amber' : 'red'} value={<KpiNum n={a.institutionalDelivery} suffix="%" />} sub="higher is better" />
        <Kpi label="Children anaemic" tone={goodLow(a.childrenAnaemic, 50, 62) === 'ok' ? 'green' : 'red'} value={<KpiNum n={a.childrenAnaemic} suffix="%" />} sub="6–59 months · lower better" />
        <Kpi label="Women anaemic" tone={goodLow(a.womenAnaemic, 45, 58) === 'ok' ? 'green' : 'red'} value={<KpiNum n={a.womenAnaemic} suffix="%" />} sub="15–49 yrs" />
        <Kpi label="Stunting < 5" tone={goodLow(a.stuntedUnder5, 30, 38) === 'ok' ? 'green' : 'amber'} value={<KpiNum n={a.stuntedUnder5} suffix="%" />} sub="lower is better" />
        <Kpi label="Full immunization" tone={goodHigh(a.fullImmunization) === 'ok' ? 'green' : 'amber'} value={<KpiNum n={a.fullImmunization} suffix="%" />} sub="12–23 months" />
        <Kpi label="Safe drinking water" tone={goodHigh(a.safeDrinkingWater, 90, 80) === 'ok' ? 'green' : 'amber'} value={<KpiNum n={a.safeDrinkingWater} suffix="%" />} />
      </div>

      <HighchartsCard title="National Family Health Survey outcomes by funding tier" subtitle="Block averages (illustrative placeholders) — does DMF spend track better outcomes?" height={320}
        options={columns(['Inst. delivery', 'Child anaemia', 'Women anaemia', 'Stunting', 'Immunization', 'Sanitation', 'Safe water'],
          byTier.map(({ t, n }) => ({ name: `Tier ${t}`, data: [n.institutionalDelivery, n.childrenAnaemic, n.womenAnaemic, n.stuntedUnder5, n.fullImmunization, n.improvedSanitation, n.safeDrinkingWater] })),
          { valueSuffix: '%' })} />

      <Card className="overflow-hidden">
        <div className="px-5 pb-2 pt-4 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">National Family Health Survey indicators by block {tier !== 'all' && `· Tier ${tier}`}</div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                <th className="px-5 py-2 text-left font-semibold">Block</th>
                <th className="px-2 py-2 text-center font-semibold">Tier</th>
                <th className="px-2 py-2 text-right font-semibold">Inst. del.</th>
                <th className="px-2 py-2 text-right font-semibold">Child anaem.</th>
                <th className="px-2 py-2 text-right font-semibold">Women anaem.</th>
                <th className="px-2 py-2 text-right font-semibold">Stunting</th>
                <th className="px-2 py-2 text-right font-semibold">Immun.</th>
                <th className="px-5 py-2 text-right font-semibold">Safe water</th>
              </tr>
            </thead>
            <tbody>
              {ds.map((d) => (
                <tr key={d.id} className="border-b border-line/70 last:border-0 hover:bg-bg">
                  <td className="px-5 py-2 font-medium text-ink">{d.name}</td>
                  <td className="px-2 py-2 text-center"><TierBadge tier={d.tier} /></td>
                  <td className="px-2 py-2 text-right tabular-nums">{d.nfhs.institutionalDelivery}%</td>
                  <td className="px-2 py-2 text-right tabular-nums" style={{ color: d.nfhs.childrenAnaemic > 62 ? C.red : C.ink }}>{d.nfhs.childrenAnaemic}%</td>
                  <td className="px-2 py-2 text-right tabular-nums">{d.nfhs.womenAnaemic}%</td>
                  <td className="px-2 py-2 text-right tabular-nums">{d.nfhs.stuntedUnder5}%</td>
                  <td className="px-2 py-2 text-right tabular-nums">{d.nfhs.fullImmunization}%</td>
                  <td className="px-5 py-2 text-right tabular-nums">{d.nfhs.safeDrinkingWater}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 text-[11px] text-muted"><Icon name="link" size={12} className="mr-1 inline" /> <b className="text-ink">Illustrative placeholders — not NFHS-5 actuals.</b> Replace with the <b className="text-ink">NFHS-5 Chandrapur fact sheet</b> (and block-level data where available) in <code className="rounded bg-ink/5 px-1">src/lib/data/districts.ts</code>.</div>
      </Card>
    </>
  );
}
