'use client';
import * as React from 'react';
import { INTERVENTIONS } from '@/lib/data/programme';
import { C, SECTOR_COLORS } from '@/lib/theme';
import { crore, pct } from '@/lib/format';
import { STATE } from '@/lib/data';
import { Card } from '@/components/ui';
import { Kpi, KpiNum, StatBox } from '@/components/kit';
import { Icon } from '@/lib/icons';
import { HighchartsCard } from '@/components/charts/HighchartsCard';
import { columns } from '@/lib/charts';

export default function InterventionsPage() {
  const totalSpend = INTERVENTIONS.reduce((s, i) => s + i.spend, 0);
  const ranked = [...INTERVENTIONS].sort((a, b) => b.spend - a.spend);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Flagship interventions" tone="gold" icon="spark" value={<KpiNum n={INTERVENTIONS.length} />} sub="real themes from the portal" />
        <Kpi label="Sanctioned in these themes" tone="green" icon="rupee" value={<KpiNum n={totalSpend} format={(x) => crore(x)} />} sub={`~${pct(totalSpend, STATE.cumulative)}% of the district programme (themes overlap)`} />
        <Kpi href="/districts" label="Blocks covered" tone="blue" icon="layers" value={<KpiNum n={STATE.blocks} />} sub={`of ${STATE.blocks} Chandrapur blocks`} />
        <Kpi label="Digital layer proposed" tone="violet" icon="spark" value={<><KpiNum n={INTERVENTIONS.length} />/{INTERVENTIONS.length}</>} sub="monitoring add-on per theme" />
      </div>

      <div>
        <div className="mb-2 flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600"><Icon name="spark" size={15} /> Flagship interventions · real portal themes with a proposed digital layer</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {INTERVENTIONS.map((it) => (
            <Card key={it.name} className="flex flex-col p-4" style={{ borderTop: `3px solid ${SECTOR_COLORS[it.sector] ?? C.brand}` }}>
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-muted">{it.sector}</div>
              <div className="mt-0.5 font-display text-[14.5px] font-bold leading-tight text-ink">{it.name}</div>
              <div className="mt-1.5 text-[11.5px] text-ink-soft">{it.what}</div>
              <div className="mt-1.5 text-[11.5px]"><span className="font-bold text-brand-600">Digital layer:</span> <span className="text-ink-soft">{it.ai}</span></div>
              <div className="mt-auto grid grid-cols-3 gap-2 pt-3">
                {it.stats.map(([l, v]) => <StatBox key={l} n={v} label={l} color={C.brand} />)}
              </div>
            </Card>
          ))}
        </div>
      </div>

      <HighchartsCard title="Sanctioned by intervention" subtitle="₹ Cr sanctioned · official" height={300}
        options={columns(ranked.map((i) => i.name), [{ name: '₹ Cr', data: ranked.map((i) => i.spend) }], { horizontal: true, valueSuffix: ' Cr' })} />

      <Card className="p-5">
        <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">How a kit ships</div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[['Need', 'identified from baseline'], ['Model Detailed Project Report', 'pre-built, costed'], ['Model Request for Proposal', 'tender-ready'], ['KPIs', 'with Monitoring & Evaluation built in'], ['Management Information System feed', 'data live from day 1']].map(([t, s], i) => (
            <div key={t} className="rounded-xl border border-line bg-bg p-3 text-center">
              <div className="mx-auto grid h-7 w-7 place-items-center rounded-full text-[12px] font-bold" style={{ background: C.brand, color: '#fff' }}>{i + 1}</div>
              <div className="mt-2 text-[12px] font-semibold text-ink">{t}</div>
              <div className="mt-0.5 text-[10px] leading-snug text-muted">{s}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-[11px] text-muted">Chandrapur&rsquo;s repeat interventions can be packaged as <b className="text-ink">kits</b> that other blocks adopt. Each kit carries its Detailed Project Report, Request for Proposal, performance indicators and a data feed, so monitoring is never retrofitted. Figures above are real; the digital layers are proposals.</div>
      </Card>
    </div>
  );
}
