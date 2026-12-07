'use client';
import * as React from 'react';
import Link from 'next/link';
import { YEARWISE, MH_STATE, FUNDS_COLLECTED } from '@/lib/data';
import { useData } from '@/lib/year';
import { crore, compact, pct } from '@/lib/format';
import { C, SECTOR_COLORS } from '@/lib/theme';
import { Kpi, KpiNum, RagPill } from '@/components/kit';
import { Card, Segmented } from '@/components/ui';
import { Icon } from '@/lib/icons';
import { HighchartsCard } from '@/components/charts/HighchartsCard';
import { trend, donut, columns } from '@/lib/charts';

const RANK_OPTS = [{ label: 'Ranking', value: 'rank' }, { label: 'How it’s scored', value: 'how' }];

function ScoreMethod() {
  const rows: [string, string, string][] = [
    ['Completion rate', '35', 'Completed projects ÷ all projects'],
    ['Fund utilisation', '30', 'Amount spent ÷ amount sanctioned'],
    ['Few overdue projects', '15', 'Full marks at 0% of ongoing projects overdue; none at ≥ 15%'],
    ['High-priority share', '10', 'High-priority sectors’ share of ₹ sanctioned vs the 70% floor'],
    ['Directly-affected-area share', '10', 'Share of ₹ sanctioned inside directly-affected areas vs the 70% floor'],
  ];
  return (
    <div className="px-5 py-4">
      <p className="text-[12.5px] leading-relaxed text-ink-soft">Each block gets a <b className="text-ink">delivery score out of 100</b>, computed entirely from the National DMF Portal project records — no manual input.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {rows.map(([t, w, s]) => (
          <div key={t} className="rounded-xl border border-line bg-bg p-3">
            <div className="font-display text-[20px] font-bold text-brand-700">{w}<span className="text-[11px] font-medium text-muted"> pts</span></div>
            <div className="text-[12.5px] font-semibold text-ink">{t}</div>
            <div className="mt-0.5 text-[11px] leading-snug text-muted">{s}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 text-[11px] text-muted">Bands: ≥ 75 healthy · 60–74 watch · &lt; 60 needs attention. The statutory PMKKKY checkpoint view is on the Compliance page.</div>
    </div>
  );
}

export default function CommandCentre() {
  const { fy, label, DISTRICTS, STATE, SECTOR_TOTALS, DISTRICT_TOTALS: T, NOT_TAGGED } = useData();
  const f = STATE.funds;
  const allYears = fy === 'all';
  const sectorRows = SECTOR_TOTALS.filter((s) => s.value > 0).map((s) => ({ name: s.sector, y: s.value, color: SECTOR_COLORS[s.sector] ?? C.muted }));
  const ranking = [...DISTRICTS].sort((a, b) => b.perf - a.perf || a.name.localeCompare(b.name));
  const [rankView, setRankView] = React.useState<'rank' | 'how'>('rank');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Kpi href="/funds" label="DMF funds collected" tone="gold" icon="rupee" value={<KpiNum n={FUNDS_COLLECTED} format={(x) => crore(x)} />} sub={allYears ? 'cumulative' : 'cumulative · not split by year'} />
        <Kpi href="/funds" label="Sanctioned (project cost)" tone="blue" icon="doc" value={<KpiNum n={f.sanctioned} format={(x) => crore(x)} />} sub={allYears ? `${compact(STATE.works.total)} projects · ${pct(f.sanctioned, FUNDS_COLLECTED)}% of collected` : `${compact(STATE.works.total)} projects · ${label}`} />
        <Kpi href="/funds" label="Expenditure" tone="green" icon="check" value={<KpiNum n={f.utilised} format={(x) => crore(x)} />} sub={`${pct(f.utilised, f.sanctioned)}% of sanctioned`} />
        <Kpi href="/works" label="Projects completed" tone="teal" icon="works" value={<KpiNum n={STATE.works.completed} />} sub={`${pct(STATE.works.completed, STATE.works.total)}% of all · ${crore(T.completedAmt)}`} />
        <Kpi href="/works" label="Ongoing" tone="violet" icon="spark" value={<KpiNum n={STATE.works.inProgress} />} sub={`${crore(T.inProgressAmt)} committed`} />
        <Kpi href="/works" label="Yet to start" tone="amber" icon="doc" value={<KpiNum n={STATE.works.notStarted} />} sub={`${crore(T.notStartedAmt)} sanctioned`} />
        <Kpi href="/works" label="Ongoing & overdue" tone="red" icon="alert" value={<KpiNum n={STATE.works.delayed} />} sub={`${crore(T.overdueAmt)} · past estimated duration`} />
        <Kpi href="/beneficiaries" label="Beneficiaries reported" tone="teal" icon="users" value={<KpiNum n={STATE.beneficiaries.reached} format={compact} />} sub="Σ reach entered on portal projects" />
        <Kpi href="/compliance" label="High-priority share (70/30)" tone="red" icon="shield" value={<KpiNum n={STATE.hpShare} suffix="%" />} sub={STATE.hpShare >= 70 ? 'meets the 70% floor' : 'below the 70% floor'} />
      </div>

      {/* collection context */}
      <Card className="flex flex-wrap items-center gap-4 px-5 py-3.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-deep"><Icon name="rupee" size={18} /></span>
        <div className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-ink-soft">
          <b className="text-ink">{crore(FUNDS_COLLECTED)} DMF funds collected</b> (figure supplied by the Foundation; the National DMF Portal does not publish a district-level collection).
          {allYears
            ? <> Of this, <b className="text-ink">{crore(f.sanctioned)}</b> ({pct(f.sanctioned, FUNDS_COLLECTED)}%) is sanctioned to projects and <b className="text-ink">{crore(f.utilised)}</b> ({pct(f.utilised, FUNDS_COLLECTED)}%) spent. Maharashtra context: {crore(MH_STATE.collection)} collected across {MH_STATE.dmfSetUp} DMF districts, state table as on 31/12/2023.</>
            : <> The year filter applies to projects: <b className="text-ink">{crore(f.sanctioned)}</b> sanctioned and <b className="text-ink">{crore(f.utilised)}</b> spent in {label}.</>}
        </div>
      </Card>

      {/* Block delivery ranking */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-4">
          <div>
            <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Block delivery ranking · {label}</div>
            <div className="mt-0.5 text-[12px] text-ink-soft">All {STATE.blocks} blocks · delivery score out of 100 from completion, utilisation, overdue works and the 70% floors</div>
          </div>
          <div className="flex items-center gap-2">
            <Segmented options={RANK_OPTS} value={rankView} onChange={(v) => setRankView(v as 'rank' | 'how')} />
            <Link href="/compliance" className="btn-ghost shrink-0 text-[12px]">Open compliance <Icon name="arrowRight" size={14} /></Link>
          </div>
        </div>

        {rankView === 'rank' ? (
          <div className="max-h-[560px] overflow-auto">
            <table className="w-full text-[12.5px]">
              <thead className="sticky top-0 z-10 bg-white">
                <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                  <th className="px-4 py-2 text-left font-semibold">Rank</th>
                  <th className="px-2 py-2 text-left font-semibold">Block</th>
                  <th className="px-2 py-2 text-right font-semibold">Sanctioned</th>
                  <th className="px-2 py-2 text-right font-semibold">Projects</th>
                  <th className="px-2 py-2 text-right font-semibold">High-priority %</th>
                  <th className="px-2 py-2 text-left font-semibold">Completed</th>
                  <th className="px-4 py-2 text-right font-semibold">Score</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((d, i) => {
                  const rank = i + 1;
                  const has = d.works.total > 0;
                  const medal = !has ? null : rank === 1 ? '#facc15' : rank === 2 ? '#cbd5e1' : rank === 3 ? '#d97706' : null;
                  const rag = !has ? 'na' : d.perf >= 75 ? 'ok' : d.perf >= 60 ? 'warn' : 'bad';
                  const ragC = rag === 'ok' ? C.green : rag === 'warn' ? C.amber : C.red;
                  const comp = pct(d.works.completed, d.works.total);
                  return (
                    <tr key={d.id} className="border-b border-line/70 last:border-0 hover:bg-bg">
                      <td className="px-4 py-2">
                        <span className="grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold" style={medal ? { background: medal, color: '#1e293b' } : { background: '#eef2f7', color: C.muted }}>{rank}</span>
                      </td>
                      <td className="px-2 py-2 font-medium text-ink">{d.name} <span className="ml-1 text-[11px] font-normal text-muted">{d.nameMr}</span></td>
                      <td className="px-2 py-2 text-right tabular-nums">{crore(d.cumulative, 1)}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{d.works.total.toLocaleString('en-IN')}</td>
                      <td className="px-2 py-2 text-right tabular-nums" style={{ color: has && d.compliance.highPrioritySharePct < 70 ? C.red : C.ink }}>{has ? `${d.compliance.highPrioritySharePct}%` : '–'}</td>
                      <td className="px-2 py-2">
                        <div className="flex items-center gap-2">
                          <div className="flex h-2 w-24 overflow-hidden rounded-full bg-ink/[0.07]"><div style={{ width: `${comp}%`, background: ragC }} className="h-full" /></div>
                          <span className="tabular-nums text-[11px] text-muted">{has ? `${comp}%` : '–'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-right"><RagPill rag={rag} label={has ? `${d.perf}` : 'No projects'} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <ScoreMethod />
        )}

        <div className="border-t border-line px-5 py-2.5 text-[11px] text-muted">Blocks follow the portal&rsquo;s “Block” field — locally called taluka / tehsil. {NOT_TAGGED.works} projects ({crore(NOT_TAGGED.sanctioned, 1)}) carry no usable block tag and appear only in district totals.</div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <HighchartsCard title="Sanctioned by financial year" subtitle="₹ Cr · all years (none recorded for 2022-23)" height={250}
          options={trend(YEARWISE.map((y) => y.year), [{ name: 'Sanctioned', data: YEARWISE.map((y) => y.amount), color: C.brand, type: 'area' }, { name: 'Spent', data: YEARWISE.map((y) => y.spent), color: C.gold, type: 'line' }], { valueSuffix: ' Cr' })} />
        <HighchartsCard title="Expenditure by sector" subtitle={`₹ Cr · ${label} (official)`} height={250}
          options={donut(sectorRows, { valueSuffix: 'Cr' })} />
        <HighchartsCard title="Sanctioned by block" subtitle={`₹ Cr · ${label} (official)`} height={250}
          options={columns(DISTRICTS.map((d) => d.name), [{ name: 'Sanctioned', data: DISTRICTS.map((d) => d.cumulative), color: C.brand }], { valueSuffix: ' Cr' })} />
      </div>

      <p className="px-1 text-[11px] text-muted">Project, sanction, expenditure, sector and area figures are <b className="text-ink">official</b> — aggregated from Chandrapur project records on the National DMF Portal (snapshot Dec 2026). Funds collected is supplied by the Foundation. Antyodaya, social-group and National Family Health Survey indicators are illustrative placeholders.</p>
    </div>
  );
}
