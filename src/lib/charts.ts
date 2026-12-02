import type { Options } from 'highcharts';
import { C } from './theme';

/** Area/line trend over labelled categories. */
export function trend(categories: string[], series: { name: string; data: number[]; color?: string; type?: 'area' | 'line' }[], opts?: { valueSuffix?: string }): Options {
  return {
    chart: { type: 'area' },
    xAxis: { categories },
    yAxis: { title: { text: undefined } },
    tooltip: { shared: true, valueSuffix: opts?.valueSuffix ?? '' },
    legend: { enabled: series.length > 1 },
    series: series.map((s) => ({ type: s.type ?? 'area', name: s.name, data: s.data, color: s.color })) as Options['series'],
  };
}

/** Single or grouped column chart. */
export function columns(categories: string[], series: { name: string; data: number[]; color?: string }[], opts?: { stacked?: boolean; valueSuffix?: string; horizontal?: boolean }): Options {
  return {
    chart: { type: opts?.horizontal ? 'bar' : 'column' },
    xAxis: { categories },
    yAxis: { title: { text: undefined }, stackLabels: { enabled: false } },
    tooltip: { shared: true, valueSuffix: opts?.valueSuffix ?? '' },
    legend: { enabled: series.length > 1 },
    plotOptions: opts?.stacked ? { column: { stacking: 'normal' }, bar: { stacking: 'normal' } } : {},
    series: series.map((s) => ({ type: opts?.horizontal ? 'bar' : 'column', name: s.name, data: s.data, color: s.color })) as Options['series'],
  };
}

/** Donut chart from name/value/colour rows. */
export function donut(rows: { name: string; y: number; color?: string }[], opts?: { valueSuffix?: string }): Options {
  return {
    chart: { type: 'pie' },
    tooltip: { pointFormat: '<b>{point.y}</b>' + (opts?.valueSuffix ? ` ${opts.valueSuffix}` : '') + ' ({point.percentage:.0f}%)' },
    plotOptions: { pie: { innerSize: '62%', dataLabels: { enabled: true, format: '{point.name}', distance: 12, style: { fontSize: '10.5px', textOutline: 'none', color: C.ink } } } },
    series: [{ type: 'pie', name: 'Share', data: rows }] as Options['series'],
  };
}
