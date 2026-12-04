'use client';
import * as React from 'react';
import Link from 'next/link';
import { C } from '@/lib/theme';
import { crore } from '@/lib/format';
import { Card, Segmented, EmptyState } from '@/components/ui';
import { Kpi, KpiNum, RagPill } from '@/components/kit';
import { Icon } from '@/lib/icons';

const NEW_DOCS = [
  { k: 'mr', label: 'Material Request', icon: 'doc' },
  { k: 'rfq', label: 'Request for Quotation', icon: 'doc' },
  { k: 'po', label: 'Purchase Order', icon: 'cart' },
  { k: 'pr', label: 'Purchase Receipt', icon: 'check' },
];

// District Mineral Foundation, Chandrapur procurement flow
type Stage = 'Material Request' | 'Request for Quotation' | 'Purchase Order' | 'Purchase Receipt';
const STAGES: Stage[] = ['Material Request', 'Request for Quotation', 'Purchase Order', 'Purchase Receipt'];
const MODULES = ['Procurement Cases', 'Material Requests', 'Request for Quotations', 'Purchase Orders', 'Purchase Receipts'];

interface Case { id: string; work: string; district: string; sector: string; value: number; stage: Stage; mode: string; rag: 'ok' | 'warn' | 'bad' }
const CASES: Case[] = [
  { id: 'PC-2026-0142', work: 'Multi-village drinking water scheme', district: 'Chandrapur', sector: 'Drinking Water', value: 18.4, stage: 'Purchase Receipt', mode: 'Open e-Tender', rag: 'ok' },
  { id: 'PC-2026-0151', work: 'PHC upgrade & medical equipment', district: 'Warora', sector: 'Health', value: 6.2, stage: 'Purchase Receipt', mode: 'Open e-Tender', rag: 'ok' },
  { id: 'PC-2026-0160', work: 'Government school STEM labs (24 schools)', district: 'Brahmapuri', sector: 'Education', value: 9.1, stage: 'Request for Quotation', mode: 'Open e-Tender', rag: 'warn' },
  { id: 'PC-2026-0168', work: 'Mobile Medical Units (3 vans)', district: 'Mul', sector: 'Health', value: 3.4, stage: 'Purchase Order', mode: 'Government e-Marketplace', rag: 'ok' },
  { id: 'PC-2026-0173', work: 'Solar micro-irrigation cluster', district: 'Rajura', sector: 'Irrigation', value: 12.8, stage: 'Request for Quotation', mode: 'Open e-Tender', rag: 'ok' },
  { id: 'PC-2026-0177', work: 'Women skill / Rural Industrial Park centre', district: 'Chimur', sector: 'Livelihood', value: 5.6, stage: 'Material Request', mode: 'Limited', rag: 'bad' },
  { id: 'PC-2026-0181', work: 'Anganwadi nutrition supplies', district: 'Saoli', sector: 'Nutrition', value: 2.1, stage: 'Material Request', mode: 'Government e-Marketplace', rag: 'warn' },
  { id: 'PC-2026-0188', work: 'Rural approach roads (Phase II)', district: 'Chandrapur', sector: 'Infrastructure', value: 22.5, stage: 'Purchase Order', mode: 'Open e-Tender', rag: 'ok' },
  { id: 'PC-2026-0192', work: 'Check-dams & water harvesting', district: 'Ballarpur', sector: 'Environment', value: 7.3, stage: 'Purchase Receipt', mode: 'Open e-Tender', rag: 'ok' },
];

const VIEW = [
  { value: 'all' as const, label: 'All' },
  { value: 'open' as const, label: 'In procurement' },
  { value: 'ordered' as const, label: 'Ordered+' },
];

export default function ProcurementPage() {
  const [view, setView] = React.useState<'all' | 'open' | 'ordered'>('all');
  const ordered = new Set<Stage>(['Purchase Order', 'Purchase Receipt']);
  const rows = CASES.filter((c) => view === 'all' || (view === 'ordered' ? ordered.has(c.stage) : !ordered.has(c.stage)));

  const totalValue = CASES.reduce((s, c) => s + c.value, 0);
  const orderedValue = CASES.filter((c) => ordered.has(c.stage)).reduce((s, c) => s + c.value, 0);
  const stageCounts = STAGES.map((s) => ({ s, n: CASES.filter((c) => c.stage === s).length }));
  const maxStage = Math.max(...stageCounts.map((x) => x.n), 1);

  return (
    <div className="space-y-4">
      {/* integration banner */}
      <Card className="flex flex-wrap items-center gap-3 p-4">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon name="link" size={18} /></span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold text-ink">District Mineral Foundation, Chandrapur procurement — end-to-end works &amp; goods procurement</div>
          <div className="text-[11.5px] text-muted">Procurement Case → Material Request → Request for Quotation → Purchase Order → Purchase Receipt. Online tendering &amp; Government e-Marketplace enabled.</div>
        </div>
        <div className="hidden flex-wrap gap-1.5 md:flex">
          {MODULES.map((m) => <span key={m} className="pill bg-slate-100 text-ink-soft">{m}</span>)}
        </div>
      </Card>

      {/* quick create */}
      <Card className="flex flex-wrap items-center gap-3 p-4">
        <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Create document</div>
        <div className="flex flex-wrap gap-2">
          {NEW_DOCS.map((d) => (
            <Link key={d.k} href={`/procurement/new#${d.k}`} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[12.5px] font-semibold text-ink-soft transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700">
              <Icon name={d.icon} size={14} /> {d.label}
            </Link>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Open cases" tone="ink" icon="cart" value={<KpiNum n={CASES.length} />} sub="across Chandrapur blocks" />
        <Kpi label="Value under procurement" tone="gold" value={<KpiNum n={totalValue} format={(x) => crore(x, 1)} />} />
        <Kpi label="Ordered (Purchase Order onward)" tone="green" value={<KpiNum n={orderedValue} format={(x) => crore(x, 1)} />} sub={`${Math.round((orderedValue / totalValue) * 100)}% of pipeline`} />
        <Kpi label="Average cycle time" tone="blue" icon="clock" value={<><KpiNum n={47} /> days</>} sub="Material Request → Purchase Order" />
      </div>

      {/* pipeline */}
      <Card className="p-5">
        <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Procurement pipeline</div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {stageCounts.map(({ s, n }, i) => (
            <div key={s} className="relative">
              <div className="rounded-xl border border-line bg-bg p-3 text-center">
                <div className="mx-auto grid h-7 w-7 place-items-center rounded-full text-[12px] font-bold" style={{ background: C.brand, color: '#fff' }}>{i + 1}</div>
                <div className="mt-2 text-[11.5px] font-semibold leading-tight text-ink">{s}</div>
                <div className="font-display text-[18px] font-bold text-ink">{n}</div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-ink/[0.08]"><div style={{ width: `${(n / maxStage) * 100}%`, background: C.brand }} className="h-full" /></div>
              </div>
              {i < STAGES.length - 1 && <span className="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-brand-600 lg:block"><Icon name="chevronRight" size={16} /></span>}
            </div>
          ))}
        </div>
      </Card>

      {/* register */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-4">
          <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Procurement cases</div>
          <Segmented options={VIEW} value={view} onChange={setView} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                <th className="px-5 py-2 text-left font-semibold">Case ID</th>
                <th className="px-3 py-2 text-left font-semibold">Work</th>
                <th className="px-3 py-2 text-left font-semibold">Block</th>
                <th className="px-3 py-2 text-left font-semibold">Mode</th>
                <th className="px-3 py-2 text-right font-semibold">Value</th>
                <th className="px-5 py-2 text-left font-semibold">Stage</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-b border-line/70 last:border-0 hover:bg-bg">
                  <td className="px-5 py-2.5 font-mono text-[11px] text-ink-soft">{c.id}</td>
                  <td className="px-3 py-2.5 font-medium text-ink">{c.work}</td>
                  <td className="px-3 py-2.5 text-ink-soft">{c.district}</td>
                  <td className="px-3 py-2.5 text-ink-soft">{c.mode}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{crore(c.value, 1)}</td>
                  <td className="px-5 py-2.5"><RagPill rag={c.rag} label={c.stage} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <EmptyState title="No cases in this view" />}
        </div>
        <div className="px-5 py-3 text-[11px] text-muted">Illustrative sample cases. Live data integrates from <b className="text-ink">Mahakhanij</b> / Government e-Marketplace / Maharashtra e-Procurement (MahaTenders).</div>
      </Card>
    </div>
  );
}
