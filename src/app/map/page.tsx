'use client';
import * as React from 'react';
import dynamic from 'next/dynamic';
import { useData } from '@/lib/year';
import { METRICS, metricRange, shade, type MetricKey } from '@/lib/data/geo';
import { C } from '@/lib/theme';
import { crore, compact, pct } from '@/lib/format';
import { Card, Segmented } from '@/components/ui';
import { RagPill, StatBox } from '@/components/kit';
import { Icon } from '@/lib/icons';

const MapDrill = dynamic(() => import('@/components/MapDrill'), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-muted">Loading map…</div>,
});

const METRIC_OPTS = METRICS.map((m) => ({ value: m.key, label: m.label }));

export default function MapPage() {
  const [metricKey, setMetricKey] = React.useState<MetricKey>('sanctioned');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const { DISTRICTS, STATE, fy } = useData();
  const metric = METRICS.find((m) => m.key === metricKey)!;
  const [lo, hi] = metricRange(metric, DISTRICTS);
  const sel = selectedId ? DISTRICTS.find((d) => d.id === selectedId) : undefined;
  const ranked = [...DISTRICTS].sort((a, b) => metric.value(b) - metric.value(a));

  return (
    <div className="space-y-4">
      {/* controls + breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px] font-medium">
          <button onClick={() => setSelectedId(null)} className={`rounded-md px-2 py-1 ${selectedId ? 'text-brand-700 hover:bg-brand-50' : 'bg-brand-50 text-brand-700'}`}>Chandrapur district</button>
          {sel && <><Icon name="chevronRight" size={14} className="text-ink-faint" /><span className="rounded-md bg-brand-50 px-2 py-1 text-brand-700">{sel.name}</span></>}
          <span className="ml-1 text-[11px] text-muted">{sel ? 'block selected' : `${STATE.blocks} block boundaries · click to focus`}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted">Colour by:</span>
          <Segmented options={METRIC_OPTS} value={metricKey} onChange={(v) => setMetricKey(v)} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.55fr_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="h-[560px] w-full p-3">
            <div className="h-full w-full overflow-hidden rounded-xl border border-line">
              <MapDrill metricKey={metricKey} selectedId={selectedId} onSelect={setSelectedId} rows={DISTRICTS} dataKey={fy} />
            </div>
          </div>
          {/* legend */}
          <div className="flex items-center gap-3 border-t border-line px-5 py-3">
            <span className="text-[11px] font-semibold text-ink-soft">{metric.label}</span>
            <div className="h-2.5 flex-1 rounded-full" style={{ background: `linear-gradient(90deg, ${shade(0.15)}, ${shade(0.55)}, ${shade(1)})` }} />
            <span className="text-[11px] tabular-nums text-muted">{metric.fmt(lo)}</span>
            <span className="text-ink-faint">→</span>
            <span className="text-[11px] tabular-nums text-muted">{metric.fmt(hi)}</span>
          </div>
        </Card>

        {/* side panel */}
        <div className="space-y-4">
          {sel ? (
            <Card className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-display text-[18px] font-semibold text-ink">{sel.name} <span className="text-[13px] font-normal text-muted">{sel.nameMr}</span></div>
                  <div className="text-[11px] text-muted">{sel.division} · {sel.works.total.toLocaleString('en-IN')} projects</div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <StatBox n={crore(sel.cumulative, 1)} label="sanctioned" color={C.brand} />
                <StatBox n={crore(sel.funds.utilised, 1)} label={`spent (${pct(sel.funds.utilised, sel.funds.sanctioned)}%)`} />
                <StatBox n={compact(sel.beneficiaries.reached)} label="beneficiaries" />
              </div>
              <div className="mt-2 grid grid-cols-4 gap-2 text-center text-[10.5px] text-muted">
                <div className="rounded-lg bg-bg py-2"><div className="font-display text-[14px] font-bold text-green">{sel.works.completed.toLocaleString('en-IN')}</div>completed</div>
                <div className="rounded-lg bg-bg py-2"><div className="font-display text-[14px] font-bold text-brand-700">{sel.works.inProgress}</div>ongoing</div>
                <div className="rounded-lg bg-bg py-2"><div className="font-display text-[14px] font-bold text-amber">{sel.works.notStarted}</div>not started</div>
                <div className="rounded-lg bg-bg py-2"><div className="font-display text-[14px] font-bold text-red">{sel.works.delayed}</div>overdue</div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-bg px-3 py-2.5">
                <span className="text-[12px] font-medium text-ink-soft">Delivery score</span>
                <RagPill rag={sel.perf >= 75 ? 'ok' : sel.perf >= 60 ? 'warn' : 'bad'} label={`${sel.perf}/100`} />
              </div>
              <div className="mt-3 text-[11.5px] text-muted">Real block boundaries (LGD sub-districts) shaded by the chosen metric. Click a block on the map or in the list to focus; hover for its figures.</div>
              <button onClick={() => setSelectedId(null)} className="btn-ghost mt-3 w-full text-[12px]"><Icon name="chevronRight" size={14} className="rotate-180" /> Back to district</button>
            </Card>
          ) : (
            <Card className="p-5">
              <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Blocks · {metric.label}</div>
              <div className="mt-3 max-h-[430px] space-y-1.5 overflow-auto pr-1">
                {ranked.map((d, i) => {
                  const t = (metric.value(d) - lo) / (hi - lo || 1);
                  return (
                    <button key={d.id} onClick={() => setSelectedId(d.id)} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-bg">
                      <span className="w-4 text-[11px] font-semibold text-ink-faint">{i + 1}</span>
                      <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: shade(0.15 + 0.85 * t) }} />
                      <span className="flex-1 truncate text-[12.5px] font-medium text-ink">{d.name}</span>
                      <span className="text-[12px] tabular-nums text-ink-soft">{metric.fmt(metric.value(d))}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 border-t border-line pt-3 text-[11px] text-muted"><Icon name="mappin" size={12} className="mr-1 inline" /> Boundaries: LGD sub-districts — {STATE.blocks} blocks of Chandrapur. Click a block or a row to focus.</div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
