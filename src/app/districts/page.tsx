'use client';
import * as React from 'react';
import { DISTRICTS, TIERS, TIER_ORDER, tierRollup, type Tier, type District } from '@/lib/data';
import { C } from '@/lib/theme';
import { crore, compact, pct } from '@/lib/format';
import { Card, Segmented } from '@/components/ui';
import { TierBadge, RagPill } from '@/components/kit';
import { Icon } from '@/lib/icons';

const TIER_OPTS = [
  { value: 'all' as const, label: 'All' },
  { value: 'A' as const, label: 'Tier A' },
  { value: 'B' as const, label: 'Tier B' },
  { value: 'C' as const, label: 'Tier C' },
];

function Chip({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold" style={{ background: ok ? C.greenBg : C.redBg, color: ok ? C.green : C.red }}>
      {ok ? '✓' : '✕'} {label}
    </span>
  );
}

function BlockCard({ d }: { d: District }) {
  const c = d.compliance;
  const comp = pct(d.works.completed, d.works.total);
  const util = pct(d.funds.utilised, d.funds.sanctioned);
  const rag = d.perf >= 75 ? 'ok' : d.perf >= 60 ? 'warn' : 'bad';
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-display text-[15px] font-semibold text-ink">{d.name} <span className="text-[12px] font-normal text-muted">{d.nameMr}</span></div>
          <div className="text-[11px] text-muted">{d.division} · {d.works.total.toLocaleString('en-IN')} projects</div>
        </div>
        <TierBadge tier={d.tier} />
      </div>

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
        <Chip label={`Overdue ${d.works.inProgress ? Math.round((d.works.delayed / d.works.inProgress) * 100) : 0}% of ongoing`} ok={d.works.inProgress === 0 || d.works.delayed / d.works.inProgress < 0.15} />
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
    </Card>
  );
}

export default function BlocksPage() {
  const [tier, setTier] = React.useState<'all' | Tier>('all');
  const list = (tier === 'all' ? DISTRICTS : DISTRICTS.filter((d) => d.tier === tier));

  return (
    <div className="space-y-4">
      {/* three tier views */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {TIER_ORDER.map((t) => {
          const r = tierRollup(t);
          const active = tier === t;
          return (
            <button key={t} onClick={() => setTier(active ? 'all' : t)} className={`card p-4 text-left transition-all ${active ? 'ring-2 ring-gold-deep' : 'lift-on-hover'}`}>
              <div className="flex items-center justify-between">
                <TierBadge tier={t} withRange />
                <span className="text-[11px] text-muted">{r.count} blocks</span>
              </div>
              <div className="mt-2 font-display text-[20px] font-bold text-ink">{crore(r.collection)}<span className="ml-1 text-[11px] font-medium text-muted">sanctioned</span></div>
              <div className="mt-1 text-[11.5px] text-ink-soft">{TIERS[t].rule}</div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10.5px] text-muted">
                <div><div className="font-display text-[13px] font-bold text-ink">{crore(r.utilised)}</div>spent</div>
                <div><div className="font-display text-[13px] font-bold text-ink">{compact(r.works)}</div>projects</div>
                <div><div className="font-display text-[13px] font-bold" style={{ color: r.perf >= 75 ? C.green : r.perf >= 60 ? C.amber : C.red }}>{r.perf}</div>avg score</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">
          <Icon name="layers" size={15} /> {tier === 'all' ? 'All Chandrapur blocks' : `${TIERS[tier as Tier].label} · ${TIERS[tier as Tier].range}`} <span className="font-medium text-muted">({list.length})</span>
        </div>
        <Segmented options={TIER_OPTS} value={tier} onChange={setTier} />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((d) => <BlockCard key={d.id} d={d} />)}
      </div>
      <p className="px-1 text-[11px] text-muted">Funding tiers are a portal construct for comparing blocks (sanctioned ₹ vs ₹100 Cr / ₹60 Cr), not statutory categories. All figures are from the National DMF Portal project records.</p>
    </div>
  );
}
