'use client';
import * as React from 'react';
import type { District } from '@/lib/data';
import { useData } from '@/lib/year';
import { C } from '@/lib/theme';
import { crore, compact, pct } from '@/lib/format';
import { Card, Segmented, EmptyState } from '@/components/ui';
import { RagPill } from '@/components/kit';
import { Icon } from '@/lib/icons';

const SORT_OPTS = [
  { value: 'sanctioned' as const, label: 'Sanctioned' },
  { value: 'score' as const, label: 'Score' },
  { value: 'name' as const, label: 'Name' },
];
type Sort = (typeof SORT_OPTS)[number]['value'];

function Chip({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold" style={{ background: ok ? C.greenBg : C.redBg, color: ok ? C.green : C.red }}>
      {ok ? '✓' : '✕'} {label}
    </span>
  );
}

function BlockCard({ d, yearLabel }: { d: District; yearLabel: string }) {
  const c = d.compliance;
  const comp = pct(d.works.completed, d.works.total);
  const util = pct(d.funds.utilised, d.funds.sanctioned);
  const rag = d.perf >= 75 ? 'ok' : d.perf >= 60 ? 'warn' : 'bad';
  return (
    <Card className="p-4">
      <div className="min-w-0">
        <div className="truncate font-display text-[15px] font-semibold text-ink">{d.name} <span className="text-[12px] font-normal text-muted">{d.nameMr}</span></div>
        <div className="text-[11px] text-muted">{d.division} · {d.works.total.toLocaleString('en-IN')} projects</div>
      </div>

      {!d.works.total ? (
        <div className="mt-3 rounded-lg bg-bg px-3 py-6 text-center text-[12px] text-muted">No projects sanctioned here in {yearLabel}.</div>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-bg py-2"><div className="font-display text-[15px] font-bold text-ink">{crore(d.cumulative, 1)}</div><div className="text-[9.5px] text-muted">sanctioned</div></div>
            <div className="rounded-lg bg-bg py-2"><div className="font-display text-[15px] font-bold text-ink">{crore(d.funds.utilised, 1)}</div><div className="text-[9.5px] text-muted">spent ({util}%)</div></div>
            <div className="rounded-lg bg-bg py-2"><div className="font-display text-[15px] font-bold text-ink">{compact(d.beneficiaries.reached)}</div><div className="text-[9.5px] text-muted">beneficiaries</div></div>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-1.5 text-center text-[10px] text-muted">
            <div><div className="text-[13px] font-bold text-green">{d.works.completed.toLocaleString('en-IN')}</div>completed</div>
            <div><div className="text-[13px] font-bold text-brand-700">{d.works.inProgress}</div>ongoing</div>
            <div><div className="text-[13px] font-bold text-amber">{d.works.notStarted}</div>not started</div>
            <div><div className="text-[13px] font-bold" style={{ color: d.works.delayed ? C.red : C.muted }}>{d.works.delayed}</div>overdue</div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <Chip label={`High-priority ${c.highPrioritySharePct}%`} ok={c.highPrioritySharePct >= 70} />
            <Chip label={`Affected-area ${c.affectedAreaSpendPct}%`} ok={c.affectedAreaSpendPct >= 70} />
            <Chip label={`Overdue ${pct(d.works.delayed, d.works.inProgress)}% of ongoing`} ok={d.works.inProgress === 0 || d.works.delayed / d.works.inProgress < 0.15} />
          </div>

          <div className="mt-3 flex items-center gap-3 border-t border-line pt-3">
            <div className="flex-1">
              <div className="mb-1 flex items-center justify-between text-[10.5px] text-muted">
                <span>Completion</span>
                <span className="tabular-nums">{comp}% of projects completed</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-ink/[0.07]"><div style={{ width: `${comp}%`, background: rag === 'ok' ? C.green : rag === 'warn' ? C.amber : C.red }} className="h-full" /></div>
            </div>
            <RagPill rag={rag} label={`${d.perf}/100`} />
          </div>
        </>
      )}
    </Card>
  );
}

export default function BlocksPage() {
  const { DISTRICTS, label } = useData();
  const [sort, setSort] = React.useState<Sort>('sanctioned');
  const [q, setQ] = React.useState('');
  const ql = q.trim().toLowerCase();
  const list = DISTRICTS.filter((d) => !ql || d.name.toLowerCase().includes(ql) || d.nameMr.includes(q.trim()))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'score' ? b.perf - a.perf : b.cumulative - a.cumulative));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">
          <Icon name="layers" size={15} /> Chandrapur blocks · {label} <span className="font-medium text-muted">({list.length})</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search block…" aria-label="Search block" className="focusable w-44 rounded-lg border border-line bg-white px-3 py-1.5 text-[12.5px] text-ink placeholder:text-ink-faint" />
          <Segmented options={SORT_OPTS} value={sort} onChange={setSort} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((d) => <BlockCard key={d.id} d={d} yearLabel={label} />)}
      </div>
      {list.length === 0 && <Card className="p-6"><EmptyState title="No block matches" sub="Try a different name." /></Card>}
      <p className="px-1 text-[11px] text-muted">All figures are from the National DMF Portal project records.</p>
    </div>
  );
}
