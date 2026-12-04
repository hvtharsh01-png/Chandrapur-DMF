'use client';
import * as React from 'react';
import { DISTRICTS, MANDATES, TOTAL_CHECKS, compliance23, districtCompliance23, ragForPct, STATE } from '@/lib/data';
import { C, RAG } from '@/lib/theme';
import { pct } from '@/lib/format';
import { Card, Segmented } from '@/components/ui';
import { Gauge, RagPill, TierBadge } from '@/components/kit';
import { Icon } from '@/lib/icons';
import { MandateMethod } from '@/components/MandateMethod';

// compact column labels for the 10 mandates (full names live in the tooltip + overview cards)
const SHORT_M = ['Mining areas', 'Affected people', 'Perspective plan', 'Audit report', 'Annual report', 'Endowment', '70 : 30 ratio', 'Governing Council', 'Public disclosure', 'Fund transfer'];
const SYM: Record<string, string> = { ok: '✓', partial: '◐', no: '✕', na: '–' };
const VIEW_OPTS = [
  { value: 'status' as const, label: 'Compliance' },
  { value: 'how' as const, label: 'How it’s scored' },
];

export default function CompliancePage() {
  const [view, setView] = React.useState<'status' | 'how'>('status');
  const DIST = React.useMemo(() => districtCompliance23(), []);
  const C23 = React.useMemo(() => new Map(DISTRICTS.map((d) => [d.id, compliance23(d)])), []);
  const slaWithin = pct(STATE.grievOpen - STATE.grievSlaBreached, STATE.grievOpen);
  const assessedAll = DIST.assessed;

  const rows: { key: string; name: string; sub?: string; tier?: 'A' | 'B' | 'C'; c: ReturnType<typeof compliance23>; strong?: boolean }[] = [
    { key: 'dist', name: 'District Mineral Foundation, Chandrapur', sub: 'district-wide', c: DIST, strong: true },
    ...DISTRICTS.map((d) => ({ key: d.id, name: d.name, tier: d.tier, c: C23.get(d.id)! })),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-[12px] text-ink-soft">10 mandates · {TOTAL_CHECKS} checkpoints · <b className="text-ink">{assessedAll}</b> assessable from the national portal today</div>
        <Segmented options={VIEW_OPTS} value={view} onChange={(v) => setView(v as 'status' | 'how')} />
      </div>

      {view === 'how' ? (
        <Card className="overflow-hidden"><MandateMethod /></Card>
      ) : (
       <>
      {/* framework intro */}
      <Card className="p-5">
        <div className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">
          <Icon name="shield" size={15} /> DMF · PMKKKY 2024 compliance framework
        </div>
        <div className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
          PMKKKY 2024 sets <b className="text-ink">10 mandates</b> broken into <b className="text-ink">{TOTAL_CHECKS} checkpoints</b>. The National DMF Portal carries project records, not governance records — so this page <b className="text-ink">computes only what the data can prove</b>: whether affected areas are tagged (mandate 1) and the two 70% floors of the 70 : 30 rule (mandate 7), for the district and for each block. Everything else shows <span className="font-semibold">pending</span> until the District Mineral Foundation, Chandrapur supplies its records (see the note at the bottom).
        </div>
      </Card>

      {/* 10 mandates overview — district level */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {DIST.mandates.map((m, mi) => {
          const assessed = m.assessed > 0;
          const p = assessed ? Math.round((m.met / m.assessed) * 100) : 0;
          const rag = !assessed ? 'na' : ragForPct(p);
          return (
            <Card key={m.n} className="p-4">
              <div className="flex items-start justify-between">
                <span className="grid h-8 w-8 place-items-center rounded-xl text-[14px] font-bold text-white" style={{ background: C.brand }}>{m.n}</span>
                <span className="text-[10px] font-semibold tabular-nums" style={{ color: RAG[rag].fg }}>{assessed ? `${m.met}/${m.assessed} assessed` : 'pending'}</span>
              </div>
              <div className="mt-2 text-[12.5px] font-semibold leading-snug text-ink">{m.name}</div>
              <div className="mt-0.5 text-[10.5px] text-muted">{m.total} checkpoint{m.total > 1 ? 's' : ''} · {SHORT_M[mi]}</div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]"><div style={{ width: `${assessed ? p : 0}%`, background: RAG[rag].fg }} className="h-full" /></div>
            </Card>
          );
        })}
      </div>

      {/* statutory gauges */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5 text-center">
          <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">70 / 30 allocation ratio</div>
          <Gauge value={STATE.hpShare} floor={70} color={STATE.hpShare >= 70 ? C.green : C.red} size={190} />
          <div className="text-[12px] font-semibold" style={{ color: STATE.hpShare >= 70 ? C.green : C.red }}>{STATE.hpShare}% to high-priority sectors {STATE.hpShare >= 70 ? '— meets floor' : '— below 70% floor'}</div>
          <div className="mt-1 text-[10.5px] text-muted">Mandate 7 · official · by ₹ sanctioned</div>
        </Card>
        <Card className="p-5 text-center">
          <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Spend in affected areas</div>
          <Gauge value={STATE.affectedAreaShare} floor={70} color={STATE.affectedAreaShare >= 70 ? C.green : C.red} size={190} />
          <div className="text-[12px] font-semibold" style={{ color: STATE.affectedAreaShare >= 70 ? C.green : C.red }}>{STATE.affectedAreaShare}% in directly affected areas {STATE.affectedAreaShare >= 70 ? '— meets floor' : ''}</div>
          <div className="mt-1 text-[10.5px] text-muted">Mandate 7 · official · portal “area of intervention”</div>
        </Card>
        <Card className="p-5 text-center">
          <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">30-day grievance Service-Level Agreement</div>
          <Gauge value={slaWithin} color={slaWithin >= 90 ? C.green : slaWithin >= 75 ? C.amber : C.red} size={190} />
          <div className="text-[12px] font-semibold text-ink">{slaWithin}% within the Service-Level Agreement · {STATE.grievSlaBreached} breached</div>
          <div className="mt-1 text-[10.5px] text-muted">Illustrative — connect the grievance register</div>
        </Card>
      </div>

      {/* 23-checkpoint matrix */}
      <Card className="overflow-hidden">
        <div className="px-5 pb-3 pt-4">
          <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Compliance matrix · district &amp; blocks</div>
          <div className="mt-0.5 text-[12px] text-ink-soft">Checkpoints met / checkpoints in the mandate · hover a cell for detail · “–” = pending input from the DMF Trust</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                <th className="sticky left-0 bg-white px-5 py-2 text-left font-semibold">Unit</th>
                <th className="px-2 py-2 text-center font-semibold">Tier</th>
                {MANDATES.map((m, mi) => (
                  <th key={m.n} className="px-1.5 py-2 text-center font-semibold" title={m.name}>
                    <span className="block text-ink">{m.n}</span>
                    <span className="mx-auto block w-[58px] truncate text-[8px] font-medium normal-case text-muted">{SHORT_M[mi]}</span>
                  </th>
                ))}
                <th className="px-4 py-2 text-right font-semibold">Assessed</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const c23 = r.c;
                const rag = c23.assessed ? ragForPct(c23.pct) : 'na';
                return (
                  <tr key={r.key} className={`border-b border-line/70 last:border-0 hover:bg-bg ${r.strong ? 'bg-brand-50/50' : ''}`}>
                    <td className={`sticky left-0 px-5 py-2 text-ink ${r.strong ? 'bg-brand-50 font-bold' : 'bg-white font-medium'}`}>
                      {r.name}{r.sub && <span className="ml-1.5 align-middle text-[8.5px] font-bold uppercase tracking-wide text-brand-600">· {r.sub}</span>}
                    </td>
                    <td className="px-2 py-2 text-center">{r.tier ? <TierBadge tier={r.tier} /> : <span className="text-muted">–</span>}</td>
                    {c23.mandates.map((me, mi) => {
                      const allNa = me.assessed === 0;
                      const cellRag = allNa ? 'na' : me.met === me.assessed && me.assessed === me.total ? 'ok' : me.met > 0 ? 'warn' : 'bad';
                      const tip = `${me.n}. ${me.name}\n` + me.checks.map((x) => `${SYM[x.status]} ${x.label}`).join('\n');
                      return (
                        <td key={mi} className="px-1.5 py-2 text-center">
                          <span className="inline-grid h-6 min-w-[26px] place-items-center rounded-md px-1 text-[10.5px] font-bold tabular-nums" style={{ background: RAG[cellRag].bg, color: RAG[cellRag].fg }} title={tip}>
                            {allNa ? '–' : `${me.met}/${me.total}`}
                          </span>
                        </td>
                      );
                    })}
                    <td className="px-4 py-2 text-right"><RagPill rag={rag} label={c23.assessed ? `${c23.met}/${c23.assessed}` : 'pending'} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-3 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1"><span className="grid h-4 w-4 place-items-center rounded text-[9px] font-bold" style={{ background: RAG.ok.bg, color: RAG.ok.fg }}>✓</span> all checkpoints met</span>
          <span className="inline-flex items-center gap-1"><span className="grid h-4 w-4 place-items-center rounded text-[9px] font-bold" style={{ background: RAG.warn.bg, color: RAG.warn.fg }}>◐</span> partly met</span>
          <span className="inline-flex items-center gap-1"><span className="grid h-4 w-4 place-items-center rounded text-[9px] font-bold" style={{ background: RAG.bad.bg, color: RAG.bad.fg }}>✕</span> none met</span>
          <span className="inline-flex items-center gap-1"><span className="grid h-4 w-4 place-items-center rounded text-[9px] font-bold" style={{ background: RAG.na.bg, color: RAG.na.fg }}>–</span> pending input</span>
          <span className="ml-auto">Non-compliance may suspend sanction &amp; fund release from the Centre.</span>
        </div>
      </Card>

      <Card className="p-5">
        <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Completing the picture</div>
        <div className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
          Audit, annual-report, perspective-plan, endowment, Governing Council and disclosure checkpoints live in the Trust&rsquo;s own records. Once the District Mineral Foundation, Chandrapur reports them, enter each status (<code className="rounded bg-ink/5 px-1">ok</code> · <code className="rounded bg-ink/5 px-1">partial</code> · <code className="rounded bg-ink/5 px-1">no</code>) in <code className="rounded bg-ink/5 px-1">DMFT_INPUT</code> in <code className="rounded bg-ink/5 px-1">src/lib/data/compliance.ts</code> — the district row, every block row and the scores above update automatically.
        </div>
      </Card>
      </>
      )}
    </div>
  );
}
