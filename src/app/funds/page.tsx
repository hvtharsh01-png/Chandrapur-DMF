'use client';
import * as React from 'react';
import { MH_STATE, INDIA, YEARWISE, FUNDS_COLLECTED } from '@/lib/data';
import { useData } from '@/lib/year';
import { C, SECTOR_COLORS } from '@/lib/theme';
import { crore, compact, pct } from '@/lib/format';
import { Card, Segmented } from '@/components/ui';
import { Kpi, KpiNum } from '@/components/kit';
import { HighchartsCard } from '@/components/charts/HighchartsCard';
import { columns, trend, donut } from '@/lib/charts';

const inr0 = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })} Cr`;
const inr2 = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const VIEW = [
  { value: 'sector' as const, label: 'By sector' },
  { value: 'block' as const, label: 'By block' },
  { value: 'agency' as const, label: 'By agency' },
];
type View = 'sector' | 'block' | 'agency';

type SRow = { name: string; works: number; sanctioned: number; expenditure: number; pct: number };
function SectorRow({ s }: { s: SRow }) {
  return (
    <tr className="border-b border-line/70 hover:bg-bg">
      <td className="px-4 py-1.5 font-medium text-ink"><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm align-middle" style={{ background: SECTOR_COLORS[s.name] ?? C.muted }} />{s.name}</td>
      <td className="px-2 py-1.5 text-right tabular-nums text-ink-soft">{s.works.toLocaleString('en-IN')}</td>
      <td className="px-2 py-1.5 text-right tabular-nums text-ink-soft">{inr2(s.sanctioned)}</td>
      <td className="px-2 py-1.5 text-right font-semibold tabular-nums text-ink">{inr2(s.expenditure)}</td>
      <td className="px-4 py-1.5 text-right tabular-nums text-ink-soft">{s.pct.toFixed(2)}%</td>
    </tr>
  );
}
function SubtotalRow({ label, s, grand }: { label: string; s: Omit<SRow, 'name'>; grand?: boolean }) {
  return (
    <tr className={`border-y border-line ${grand ? 'bg-brand-50 font-bold text-ink' : 'bg-bg font-semibold text-ink-soft'}`}>
      <td className="px-4 py-1.5">{label}</td>
      <td className="px-2 py-1.5 text-right tabular-nums">{s.works.toLocaleString('en-IN')}</td>
      <td className="px-2 py-1.5 text-right tabular-nums">{inr2(s.sanctioned)}</td>
      <td className="px-2 py-1.5 text-right tabular-nums">{inr2(s.expenditure)}</td>
      <td className="px-4 py-1.5 text-right tabular-nums">{s.pct.toFixed(2)}%</td>
    </tr>
  );
}

export default function FundsPage() {
  const { DISTRICT_TOTALS: T, SECTORS, SECTOR_TOTALS, DISTRICTS, AGENCIES, THEMES, NOT_TAGGED, fy, label } = useData();
  const [view, setView] = React.useState<View>('sector');

  const hp = SECTORS.filter((s) => s.group === 'hp');
  const other = SECTORS.filter((s) => s.group === 'other');
  const subtotal = (arr: typeof SECTORS) => ({
    works: arr.reduce((s, x) => s + x.works, 0), sanctioned: arr.reduce((s, x) => s + x.sanctioned, 0),
    expenditure: arr.reduce((s, x) => s + x.expenditure, 0), pct: arr.reduce((s, x) => s + x.pct, 0),
  });
  const hpSub = subtotal(hp), otherSub = subtotal(other);

  const blocks = [...DISTRICTS].sort((a, b) => b.cumulative - a.cumulative);
  const sectorRows = SECTOR_TOTALS.filter((s) => s.value > 0).map((s) => ({ name: s.sector, y: s.value, color: SECTOR_COLORS[s.sector] ?? C.muted }));
  const balance = T.sanctioned - T.expenditure - T.scrappedAmt;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Kpi label="Funds collected" tone="gold" icon="rupee" value={<KpiNum n={FUNDS_COLLECTED} format={(x) => crore(x)} />} sub="cumulative · supplied by the Foundation" />
        <Kpi label="Sanctioned (project cost)" tone="blue" icon="doc" value={<KpiNum n={T.sanctioned} format={(x) => crore(x)} />} sub={`${compact(T.works)} projects · ${label}`} />
        <Kpi label="Expenditure" tone="green" icon="check" value={<KpiNum n={T.expenditure} format={(x) => crore(x)} />} sub={`${pct(T.expenditure, T.sanctioned)}% of sanctioned`} />
        <Kpi label="Committed, yet to spend" tone="ink" icon="doc" value={<KpiNum n={balance} format={(x) => crore(x)} />} sub="excl. cancelled projects" />
        <Kpi label="Not yet sanctioned" tone="amber" icon="arrowUpRight" value={fy === 'all' ? <KpiNum n={FUNDS_COLLECTED - T.sanctioned} format={(x) => crore(x)} /> : '—'} sub={fy === 'all' ? 'collected minus sanctioned' : 'no year-wise collection figure'} />
      </div>


      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
        <HighchartsCard title="Sanctioned & spent by financial year" subtitle="₹ Cr · FY recorded on each project · no projects tagged to 2022-23" height={270}
          options={trend(YEARWISE.map((y) => y.year), [{ name: 'Sanctioned', data: YEARWISE.map((y) => y.amount), color: C.brand, type: 'area' }, { name: 'Spent', data: YEARWISE.map((y) => y.spent), color: C.gold, type: 'line' }], { valueSuffix: ' Cr' })} />
        <HighchartsCard title="Fund pipeline" subtitle={fy === 'all' ? '₹ Cr · collected → sanctioned → spent' : `₹ Cr · sanctioned → spent · ${label}`} height={270}
          options={columns(fy === 'all' ? ['Collected', 'Sanctioned', 'Spent'] : ['Sanctioned', 'Spent'], [{ name: '₹ Cr', data: fy === 'all' ? [FUNDS_COLLECTED, T.sanctioned, T.expenditure] : [T.sanctioned, T.expenditure], color: C.brand }], { valueSuffix: ' Cr' })} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.5fr]">
        <HighchartsCard title="Expenditure by sector" subtitle="₹ Cr · high-priority first (official)" height={340} options={donut(sectorRows, { valueSuffix: 'Cr' })} />

        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-4">
            <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">{view === 'sector' ? 'Sector-wise works & funds' : view === 'block' ? 'Block-wise progress' : 'Implementing agencies'} <span className="font-medium text-muted">· official, ₹ Cr</span></div>
            <Segmented options={VIEW} value={view} onChange={setView} />
          </div>
          <div className="max-h-[440px] overflow-auto">
            {view === 'sector' && (
              <table className="w-full text-[12px]">
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                    <th className="px-4 py-2 text-left font-semibold">Sector</th>
                    <th className="px-2 py-2 text-right font-semibold">Projects</th>
                    <th className="px-2 py-2 text-right font-semibold">Sanctioned</th>
                    <th className="px-2 py-2 text-right font-semibold">Expenditure</th>
                    <th className="px-4 py-2 text-right font-semibold">Share %</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-brand-50/60"><td colSpan={5} className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wide text-brand-700">High-priority sectors</td></tr>
                  {hp.map((s) => <SectorRow key={s.name} s={s} />)}
                  <SubtotalRow label="High-priority total" s={hpSub} />
                  <tr className="bg-slate-50"><td colSpan={5} className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wide text-ink-soft">Other priority sectors</td></tr>
                  {other.map((s) => <SectorRow key={s.name} s={s} />)}
                  <SubtotalRow label="Other total" s={otherSub} />
                  <SubtotalRow label="Grand total" s={{ works: T.works, sanctioned: T.sanctioned, expenditure: T.expenditure, pct: 100 }} grand />
                </tbody>
              </table>
            )}
            {view === 'block' && (
              <table className="w-full text-[12px]">
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                    <th className="px-4 py-2 text-left font-semibold">Block</th>
                    <th className="px-2 py-2 text-right font-semibold">Projects</th>
                    <th className="px-2 py-2 text-right font-semibold">Sanctioned</th>
                    <th className="px-2 py-2 text-right font-semibold">Expenditure</th>
                    <th className="px-4 py-2 text-right font-semibold">Spent %</th>
                  </tr>
                </thead>
                <tbody>
                  {blocks.map((d) => (
                    <tr key={d.id} className="border-b border-line/70 last:border-0 hover:bg-bg">
                      <td className="px-4 py-2 font-medium text-ink">{d.name}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{d.works.total.toLocaleString('en-IN')}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{inr2(d.funds.sanctioned)}</td>
                      <td className="px-2 py-2 text-right font-semibold tabular-nums text-ink">{inr2(d.funds.utilised)}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-ink-soft">{pct(d.funds.utilised, d.funds.sanctioned)}%</td>
                    </tr>
                  ))}
                  <tr className="border-b border-line/70 text-ink-soft">
                    <td className="px-4 py-2 italic">Not tagged to a block</td>
                    <td className="px-2 py-2 text-right tabular-nums">{NOT_TAGGED.works}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{inr2(NOT_TAGGED.sanctioned)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{inr2(NOT_TAGGED.expenditure)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{pct(NOT_TAGGED.expenditure, NOT_TAGGED.sanctioned)}%</td>
                  </tr>
                  <tr className="border-t-2 border-line bg-brand-50 font-bold text-ink">
                    <td className="px-4 py-2">Chandrapur district</td>
                    <td className="px-2 py-2 text-right tabular-nums">{T.works.toLocaleString('en-IN')}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{inr2(T.sanctioned)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{inr2(T.expenditure)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{pct(T.expenditure, T.sanctioned)}%</td>
                  </tr>
                </tbody>
              </table>
            )}
            {view === 'agency' && (
              <table className="w-full text-[12px]">
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                    <th className="px-4 py-2 text-left font-semibold">Implementing agency (top 14 by ₹)</th>
                    <th className="px-2 py-2 text-right font-semibold">Projects</th>
                    <th className="px-2 py-2 text-right font-semibold">Sanctioned</th>
                    <th className="px-2 py-2 text-right font-semibold">Spent</th>
                    <th className="px-2 py-2 text-right font-semibold">Done</th>
                    <th className="px-4 py-2 text-right font-semibold">Ongoing</th>
                  </tr>
                </thead>
                <tbody>
                  {AGENCIES.map((a) => (
                    <tr key={a.name} className="border-b border-line/70 last:border-0 hover:bg-bg">
                      <td className="px-4 py-2 font-medium text-ink">{a.name}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{a.works.toLocaleString('en-IN')}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{inr2(a.sanctioned)}</td>
                      <td className="px-2 py-2 text-right font-semibold tabular-nums text-ink">{inr2(a.spent)}</td>
                      <td className="px-2 py-2 text-right tabular-nums text-ink-soft">{a.completed.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-ink-soft">{a.ongoing}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="px-5 py-3 text-[11px] text-muted">Source: <b className="text-ink">National DMF Portal</b> — Chandrapur project records (snapshot 2 Dec 2026) · {label}. Maharashtra: sanctioned {inr0(MH_STATE.sanctioned)}, spent {inr0(MH_STATE.spent)}; India: sanctioned {inr0(INDIA.sanctioned)}. Agency names are as entered on the portal (some are variants of the same office).</div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Where the money goes — major themes</div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {THEMES.map(([label, sector, works, amt]) => (
            <div key={label} className="flex items-center gap-3 rounded-xl border border-line bg-bg px-3 py-2">
              <span className="h-8 w-1 shrink-0 rounded-full" style={{ background: SECTOR_COLORS[sector] ?? C.brand }} />
              <div className="min-w-0 flex-1"><div className="truncate text-[12.5px] font-semibold text-ink">{label}</div><div className="text-[10.5px] text-muted">{sector} · {works.toLocaleString('en-IN')} projects</div></div>
              <div className="font-display text-[14px] font-bold text-ink">{inr0(amt)}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
