'use client';
import * as React from 'react';
import dynamic from 'next/dynamic';
import { FIELD_ENTRIES, FIELD_TOTALS } from '@/lib/data/field';
import { C } from '@/lib/theme';
import { compact } from '@/lib/format';
import { Card } from '@/components/ui';
import { Kpi, KpiNum, RagPill } from '@/components/kit';
import { Icon } from '@/lib/icons';
import PhotoUpload from '@/components/PhotoUpload';
import { HighchartsCard } from '@/components/charts/HighchartsCard';
import { columns } from '@/lib/charts';

const FieldMap = dynamic(() => import('@/components/FieldMap'), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-muted">Loading map…</div>,
});

const STATUS_RAG = { verified: 'ok', pending: 'warn', flagged: 'bad' } as const;

export default function FieldPage() {
  const bySector = Object.entries(
    FIELD_ENTRIES.reduce((acc, e) => { acc[e.sector] = (acc[e.sector] ?? 0) + e.benefitted; return acc; }, {} as Record<string, number>)
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Geo-tagged sites" tone="gold" icon="mappin" value={<KpiNum n={FIELD_TOTALS.sites} />} sub="field works mapped" />
        <Kpi label="Site photos" tone="blue" icon="doc" value={<KpiNum n={FIELD_TOTALS.photos} />} sub="geo-tagged uploads" />
        <Kpi label="Beneficiaries benefitted" tone="green" icon="users" value={<KpiNum n={FIELD_TOTALS.benefitted} format={compact} />} sub="verified at site" />
        <Kpi label="Verified" tone="green" icon="check" value={<KpiNum n={FIELD_TOTALS.verified} />} />
        <Kpi label="Pending" tone="amber" value={<KpiNum n={FIELD_TOTALS.pending} />} sub="awaiting field check" />
        <Kpi label="Flagged" tone="red" icon="alert" value={<KpiNum n={FIELD_TOTALS.flagged} />} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between px-5 pb-2 pt-4">
            <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Geo-tagged works map</div>
            <div className="flex items-center gap-3 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: C.green }} /> verified</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: C.amber }} /> pending</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: C.red }} /> flagged</span>
            </div>
          </div>
          <div className="h-[440px] w-full px-3 pb-3">
            <div className="h-full w-full overflow-hidden rounded-xl ring-1 ring-line"><FieldMap /></div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600"><Icon name="mappin" size={15} /> Field capture</div>
            <div className="mb-3 mt-0.5 text-[12px] text-ink-soft">Upload geo-tagged site photos for a work and record beneficiaries benefitted.</div>
            <PhotoUpload />
          </Card>
          <HighchartsCard title="Benefitted by sector" subtitle="People reached at geo-tagged sites" height={210}
            options={columns(bySector.map((r) => r[0]), [{ name: 'Benefitted', data: bySector.map((r) => r[1]) }], { horizontal: true })} />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="px-5 pb-2 pt-4 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Field visit log</div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="border-b-2 border-line text-[10px] uppercase tracking-wide text-muted">
                <th className="px-5 py-2 text-left font-semibold">Visit ID</th>
                <th className="px-3 py-2 text-left font-semibold">Work</th>
                <th className="px-3 py-2 text-left font-semibold">Block</th>
                <th className="px-3 py-2 text-left font-semibold">Coordinates</th>
                <th className="px-3 py-2 text-right font-semibold">Photos</th>
                <th className="px-3 py-2 text-right font-semibold">Benefitted</th>
                <th className="px-5 py-2 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {FIELD_ENTRIES.map((e) => (
                <tr key={e.id} className="border-b border-line/70 last:border-0 hover:bg-bg">
                  <td className="px-5 py-2.5 font-mono text-[11px] text-ink-soft">{e.id}</td>
                  <td className="px-3 py-2.5 font-medium text-ink">{e.work}</td>
                  <td className="px-3 py-2.5 text-ink-soft">{e.district}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-muted">{e.lat}, {e.lng}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{e.photos}</td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-ink">{e.benefitted.toLocaleString('en-IN')}</td>
                  <td className="px-5 py-2.5 text-right"><RagPill rag={STATUS_RAG[e.status]} label={e.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 text-[11px] text-muted"><Icon name="link" size={12} className="mr-1 inline" /> Geo-tagging, photo capture & beneficiary verification for <b className="text-ink">District Mineral Foundation, Chandrapur</b> field works. Projects are real (largest on the portal); visit counts, photos and verification status are <b className="text-ink">illustrative</b> until wired to file storage.</div>
      </Card>
    </div>
  );
}
