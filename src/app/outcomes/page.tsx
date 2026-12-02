'use client';
import * as React from 'react';
import { OUTCOMES, ANAEMIA_TREND, OUTPUT_VS_OUTCOME, ME_KPIS } from '@/lib/data/programme';
import { C } from '@/lib/theme';
import { Card } from '@/components/ui';
import { Kpi, KpiNum, RagPill } from '@/components/kit';
import { Icon } from '@/lib/icons';
import { HighchartsCard, type Highcharts } from '@/components/charts/HighchartsCard';
import { columns } from '@/lib/charts';

const clamp = (n: number) => Math.max(0, Math.min(100, n));

export default function OutcomesPage() {
  const anaemia: Highcharts.Options = {
    chart: { type: 'line' },
    xAxis: { categories: ANAEMIA_TREND.labels },
    yAxis: { max: 80, title: { text: undefined } },
    tooltip: { shared: true, valueSuffix: '%' },
    series: [
      { type: 'line', name: 'Actual', data: ANAEMIA_TREND.actual, color: C.red },
      { type: 'line', name: 'Target path', data: ANAEMIA_TREND.targetPath, color: C.green, dashStyle: 'ShortDash' },
    ],
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Outcome KPIs on track" tone="green" icon="check" value={<KpiNum n={ME_KPIS.onTrack} suffix="%" />} sub="meeting target path" />
        <Kpi label="KPIs lagging" tone="amber" icon="alert" value={<KpiNum n={ME_KPIS.lagging} suffix="%" />} sub="need course-correction" />
        <Kpi label="Social audits" tone="blue" icon="shield" value={<KpiNum n={ME_KPIS.socialAudits} />} sub="conducted this year" />
        <Kpi label="Agencies ranked" tone="violet" icon="list" value={<KpiNum n={ME_KPIS.agenciesRanked} />} sub="on delivery performance" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <HighchartsCard title="Child anaemia — flagship outcome" subtitle="% (lower is better) · actual vs target path" height={280} options={anaemia} />
        <HighchartsCard title="Output vs outcome by sector" subtitle="% of target achieved" height={280}
          options={columns(OUTPUT_VS_OUTCOME.map((o) => o.sector), [{ name: '% of target', data: OUTPUT_VS_OUTCOME.map((o) => o.pct) }], { horizontal: true, valueSuffix: '%' })} />
      </div>

      <Card className="overflow-hidden">
        <div className="px-5 pb-2 pt-4">
          <div className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600"><Icon name="target" size={15} /> Outcome scorecard</div>
          <div className="mt-0.5 text-[12px] text-ink-soft">Baseline → current → target. Output is measured quarterly, outcome annually (OOMF, NITI Aayog) — judge DMF by lives changed, not rupees spent.</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                <th className="px-5 py-2 text-left font-semibold">Indicator</th>
                <th className="px-3 py-2 text-left font-semibold">Sector</th>
                <th className="px-3 py-2 text-right font-semibold">Baseline</th>
                <th className="px-3 py-2 text-right font-semibold">Now</th>
                <th className="px-3 py-2 text-right font-semibold">Target</th>
                <th className="px-3 py-2 text-left font-semibold">Progress to target</th>
                <th className="px-5 py-2 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {OUTCOMES.map((o) => {
                const prog = clamp(((o.current - o.baseline) / ((o.target - o.baseline) || 1)) * 100);
                const u = o.unit ?? '';
                return (
                  <tr key={o.indicator} className="border-b border-line/70 last:border-0 hover:bg-bg">
                    <td className="px-5 py-2.5 font-medium text-ink">{o.indicator}</td>
                    <td className="px-3 py-2.5 text-ink-soft">{o.sector}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-muted">{o.baseline}{u}</td>
                    <td className="px-3 py-2.5 text-right font-bold tabular-nums text-ink">{o.current}{u}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-muted">{o.target}{u}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-ink/[0.07]"><div style={{ width: `${prog}%`, background: o.rag === 'ok' ? C.green : o.rag === 'warn' ? C.amber : C.red }} className="h-full" /></div>
                        <span className="w-9 text-[11px] tabular-nums text-muted">{Math.round(prog)}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-2.5 text-right"><RagPill rag={o.rag} label={o.rag === 'ok' ? 'On track' : o.rag === 'warn' ? 'Watch' : 'Lagging'} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 text-[11px] text-muted"><Icon name="link" size={12} className="mr-1 inline" /> Outcome indicators triangulate with <b className="text-ink">National Family Health Survey</b> and line-department MIS (Poshan Tracker, UDISE+, HMIS).</div>
      </Card>
    </div>
  );
}
