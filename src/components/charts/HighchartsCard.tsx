'use client';
import * as React from 'react';
import HighchartsReact from 'highcharts-react-official';
import Highcharts from 'highcharts';

// District Mineral Foundation, Chandrapur — blue + orange palette for Highcharts.
const BRAND_HEXES = [
  '#1d63c8', // brand blue   (major)
  '#f97316', // orange       (major)
  '#5b9bf0', // light blue   (minor)
  '#0891b2', // cyan         (minor)
  '#fb923c', // light orange (accent)
  '#144a9c', // navy         (accent)
  '#94a3b8', // slate faint  (tail)
];

function lighten(hex: string, amount: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount).toString(16).padStart(2, '0');
  return `#${mix(r)}${mix(g)}${mix(b)}`;
}

export function barGradient(hex: string): Highcharts.GradientColorObject {
  return { linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 }, stops: [[0, lighten(hex, 0.3)], [1, hex]] };
}

const BRAND_COLORS = BRAND_HEXES.map(barGradient);

let themeApplied = false;
function applyTheme() {
  if (themeApplied) return;
  themeApplied = true;
  Highcharts.setOptions({
    accessibility: { enabled: false },
    colors: BRAND_COLORS,
    chart: {
      backgroundColor: 'transparent',
      style: { fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif' },
      spacing: [12, 16, 10, 6],
    },
    title: { text: undefined },
    credits: { enabled: false },
    legend: {
      itemStyle: { color: '#334155', fontWeight: '700', fontSize: '12px' },
      itemHoverStyle: { color: '#1d63c8' },
    },
    xAxis: {
      labels: { style: { color: '#334155', fontSize: '11.5px', fontWeight: '600' } },
      lineColor: '#e2e8f0', tickColor: '#e2e8f0', gridLineColor: 'transparent',
    },
    yAxis: {
      labels: { style: { color: '#334155', fontSize: '11.5px', fontWeight: '600' } },
      title: { text: undefined },
      gridLineColor: '#eef2f7', gridLineDashStyle: 'ShortDash',
    },
    tooltip: {
      backgroundColor: 'rgba(15,23,42,0.96)', borderRadius: 10, borderWidth: 0,
      style: { color: '#fff', fontSize: '12px', fontWeight: '500' }, useHTML: true, padding: 10,
      shadow: { color: 'rgba(15,23,42,0.3)', offsetX: 0, offsetY: 6, opacity: 0.5, width: 12 },
    },
    plotOptions: {
      series: { animation: { duration: 700 } },
      column: { borderRadius: 5, borderWidth: 0 },
      bar: { borderRadius: 5, borderWidth: 0 },
      pie: { borderWidth: 0, dataLabels: { style: { fontWeight: '600', fontSize: '11px' } } },
      line: { lineWidth: 2.5, marker: { lineWidth: 2, lineColor: '#fff' } },
      area: { fillOpacity: 0.16 },
    },
  } as unknown as Highcharts.Options);
}

export function HighchartsCard({ title, subtitle, options, height = 300, headerAction, className = '' }: {
  title?: string; subtitle?: string; options: Highcharts.Options; height?: number; headerAction?: React.ReactNode; className?: string;
}) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { applyTheme(); setMounted(true); }, []);
  const merged: Highcharts.Options = { ...options, chart: { ...(options.chart ?? {}), height } };
  return (
    <div className={`card p-4 sm:p-5 ${className}`}>
      {(title || subtitle || headerAction) && (
        <div className="mb-2 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">{title}</div>}
            {subtitle && <div className="mt-0.5 text-[12px] text-ink-soft">{subtitle}</div>}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}
      {mounted ? <HighchartsReact highcharts={Highcharts} options={merged} /> : <div style={{ height }} className="skeleton rounded-xl" aria-hidden />}
    </div>
  );
}

export { Highcharts };
