'use client';
import * as React from 'react';
import { type Work } from '@/lib/data';
import { useData } from '@/lib/year';
import { C } from '@/lib/theme';
import { crore, pct } from '@/lib/format';
import { Card, Segmented, Select, EmptyState } from '@/components/ui';
import { Kpi, KpiNum, FourGate, RagPill } from '@/components/kit';
import { HighchartsCard } from '@/components/charts/HighchartsCard';
import { columns } from '@/lib/charts';

const FILTERS = [
  { value: 'all' as const, label: 'All' },
  { value: 'pending' as const, label: 'Not started' },
  { value: 'warn' as const, label: 'In progress' },
  { value: 'bad' as const, label: 'Stalled / cancelled' },
  { value: 'ok' as const, label: 'Completed' },
];
type Filter = (typeof FILTERS)[number]['value'];

function match(w: Work, f: Filter): boolean {
  if (f === 'all') return true;
  if (f === 'pending') return w.status === 'Yet to start';
  if (f === 'warn') return w.status === 'In progress';
  return w.rag === f && w.status !== 'Yet to start';
}

export default function WorksPage() {
  const { WORKS, STATE, DISTRICT_TOTALS: T, label } = useData();
  const [filter, setFilter] = React.useState<Filter>('all');
  const [block, setBlock] = React.useState('');
  const [q, setQ] = React.useState('');

  const ql = q.trim().toLowerCase();
  const rows = WORKS.filter((w) => match(w, filter)).filter((w) => !block || w.district === block)
    .filter((w) => !ql || `${w.name} ${w.village ?? ''} ${w.agency ?? ''} ${w.sector} ${w.id}`.toLowerCase().includes(ql));
  const blockOpts = [{ value: '', label: 'All blocks' }, ...Array.from(new Set(WORKS.map((w) => w.district))).sort().map((d) => ({ value: d, label: d }))];

  const stage = [
    { label: 'Completed', value: STATE.works.completed },
    { label: 'Ongoing', value: STATE.works.inProgress },
    { label: 'Yet to start', value: STATE.works.notStarted },
    { label: 'Cancelled', value: STATE.works.scrapped },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Total projects" tone="ink" icon="works" value={<KpiNum n={STATE.works.total} />} sub={`${crore(T.sanctioned)} sanctioned · official`} />
        <Kpi label="Completed" tone="green" icon="check" value={<KpiNum n={STATE.works.completed} />} sub={`${pct(STATE.works.completed, STATE.works.total)}% · ${crore(T.completedAmt)}`} />
        <Kpi label="Ongoing" tone="blue" value={<KpiNum n={STATE.works.inProgress} />} sub={`${crore(T.inProgressAmt)} · ${STATE.works.delayed} past estimated duration`} />
        <Kpi label="Yet to start / cancelled" tone="amber" icon="alert" value={<><KpiNum n={STATE.works.notStarted} /> / <KpiNum n={STATE.works.scrapped} /></>} sub={`${crore(T.notStartedAmt)} awaiting start · ${crore(T.scrappedAmt)} cancelled`} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.4fr]">
        <HighchartsCard title="Projects by stage" subtitle={`District Mineral Foundation, Chandrapur · ${label} (official)`} height={260}
          options={columns(stage.map((s) => s.label), [{ name: 'Projects', data: stage.map((s) => s.value), color: C.brand }], { horizontal: true })} />

        <Card className="p-5">
          <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">The four-gate model</div>
          <div className="mt-1 text-[12px] text-ink-soft">Every work moves through four gates. A stalled gate is flagged automatically — the classic DMF leakage points are an advance without progress, and an advance without a Utilisation Certificate. Gates below are inferred from the portal&rsquo;s status and spend fields.</div>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {[['Detailed Project Report', 'Approved & costed'], ['Funds', 'Sanctioned & released'], ['Advance', 'Disbursed to agency'], ['Completed', 'Done + Utilisation Certificate']].map(([g, sub], i) => (
              <div key={g} className="rounded-xl border border-line bg-bg p-3 text-center">
                <div className="mx-auto grid h-7 w-7 place-items-center rounded-full text-[12px] font-bold" style={{ background: C.brand, color: '#fff' }}>{i + 1}</div>
                <div className="mt-2 text-[12px] font-semibold text-ink">{g}</div>
                <div className="mt-0.5 text-[10px] leading-snug text-muted">{sub}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-4">
          <div>
            <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Works register · largest {WORKS.length} projects</div>
            <div className="mt-0.5 text-[11px] text-muted">of {STATE.works.total.toLocaleString('en-IN')} on the national portal · real project IDs</div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search project, village, agency…" className="focusable w-52 rounded-lg border border-line bg-white px-3 py-1.5 text-[12.5px] text-ink placeholder:text-ink-faint" />
            <Select value={block} onChange={setBlock} options={blockOpts} />
            <Segmented options={FILTERS} value={filter} onChange={setFilter} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                <th className="px-5 py-2 text-left font-semibold">Project</th>
                <th className="px-3 py-2 text-left font-semibold">Sector</th>
                <th className="px-3 py-2 text-left font-semibold">Block · village</th>
                <th className="px-3 py-2 text-right font-semibold">Sanctioned</th>
                <th className="px-3 py-2 text-center font-semibold">Four gates</th>
                <th className="px-3 py-2 text-right font-semibold">Spent</th>
                <th className="px-5 py-2 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((w) => (
                <tr key={w.id} className="border-b border-line/70 last:border-0 hover:bg-bg">
                  <td className="max-w-[360px] px-5 py-2.5">
                    <div className="font-medium text-ink">{w.name}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-muted">{w.id} · {w.fy}{w.agency ? ` · ${w.agency}` : ''}</div>
                  </td>
                  <td className="px-3 py-2.5 text-ink-soft">{w.sector}</td>
                  <td className="px-3 py-2.5 text-ink-soft">{w.district}{w.village ? <span className="text-muted"> · {w.village}</span> : null}</td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-ink">{crore(w.amount, 2)}</td>
                  <td className="px-3 py-2.5"><div className="flex justify-center"><FourGate dpr={w.dpr} fund={w.fund} advance={w.advance} done={w.done} /></div></td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="ml-auto flex w-28 items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/[0.07]"><div style={{ width: `${w.progressPct}%`, background: w.rag === 'ok' ? C.green : w.rag === 'bad' ? C.red : C.brand }} className="h-full" /></div>
                      <span className="w-9 text-right text-[11px] tabular-nums text-muted">{w.progressPct}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-2.5 text-right"><RagPill rag={w.rag} label={w.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <EmptyState title="No works match" sub="Try a different status, block or search term." />}
        </div>
        <div className="px-5 py-3 text-[11px] text-muted">Progress = amount spent ÷ amount sanctioned. Wire the full {STATE.works.total.toLocaleString('en-IN')}-project register (and <code className="rounded bg-ink/5 px-1">Mahakhanij</code> / e-Procurement) to see every work here.</div>
      </Card>
    </div>
  );
}
