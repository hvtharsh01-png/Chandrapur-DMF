'use client';
import * as React from 'react';
import { Icon } from '@/lib/icons';
import type { FieldDef, FormDef, ItemCol } from '@/lib/procurementForms';
import PhotoUpload from './PhotoUpload';

function Label({ def }: { def: FieldDef }) {
  return <label className="label-eyebrow mb-1 block">{def.label}{def.required && <span className="text-red"> *</span>}</label>;
}

function Field({ def, value, onChange }: { def: FieldDef; value: any; onChange: (v: any) => void }) {
  const input = 'focusable control-border w-full rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink-faint';
  if (def.type === 'check') {
    return (
      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-line bg-bg px-3 py-2.5">
        <span onClick={() => onChange(!value)} className={`relative h-5 w-9 rounded-full transition-colors ${value ? 'bg-brand-600' : 'bg-slate-300'}`}>
          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${value ? 'left-[18px]' : 'left-0.5'}`} />
        </span>
        <span className="text-[13px] font-medium text-ink">{def.label}</span>
      </label>
    );
  }
  return (
    <div>
      <Label def={def} />
      {def.type === 'select' ? (
        <select value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={`${input} appearance-none`}>
          <option value="">Select…</option>
          {def.options?.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : def.type === 'textarea' ? (
        <textarea value={value ?? ''} onChange={(e) => onChange(e.target.value)} rows={2} placeholder={def.placeholder} className={input} />
      ) : (
        <div className="relative">
          {def.type === 'currency' && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">₹</span>}
          <input
            type={def.type === 'date' ? 'date' : def.type === 'datetime' ? 'datetime-local' : def.type === 'currency' || def.type === 'percent' || def.type === 'int' || def.type === 'float' ? 'number' : 'text'}
            value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={def.placeholder}
            className={`${input} ${def.type === 'currency' ? 'pl-7' : ''} ${def.type === 'percent' ? 'pr-7' : ''}`} />
          {def.type === 'percent' && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">%</span>}
        </div>
      )}
    </div>
  );
}

interface Row { [k: string]: string }
function ItemsTable({ label, columns, computeAmount }: { label: string; columns: ItemCol[]; computeAmount?: boolean }) {
  const blank = (): Row => Object.fromEntries(columns.map((c) => [c.key, '']));
  const [rows, setRows] = React.useState<Row[]>([blank(), blank()]);
  const set = (i: number, key: string, v: string) => setRows((rs) => rs.map((r, j) => {
    if (j !== i) return r;
    const nr = { ...r, [key]: v };
    if (computeAmount && (key === 'qty' || key === 'rate')) {
      const q = parseFloat(key === 'qty' ? v : nr.qty) || 0;
      const rate = parseFloat(key === 'rate' ? v : nr.rate) || 0;
      nr.amount = q && rate ? String(Math.round(q * rate)) : nr.amount;
    }
    return nr;
  }));
  const total = computeAmount ? rows.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0) : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="text-[12px] font-bold uppercase tracking-wide text-ink-soft">{label}</div>
        <button type="button" onClick={() => setRows((r) => [...r, blank()])} className="btn-ghost px-2.5 py-1 text-[12px]"><Icon name="check" size={13} /> Add row</button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-[12.5px]">
          <thead><tr className="bg-bg text-[10px] uppercase tracking-wide text-muted">
            {columns.map((c) => <th key={c.key} className="px-2.5 py-2 text-left font-semibold">{c.label}</th>)}
            <th className="w-8" />
          </tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-line">
                {columns.map((c) => (
                  <td key={c.key} className="px-1.5 py-1">
                    <input value={r[c.key]} onChange={(e) => set(i, c.key, e.target.value)} readOnly={computeAmount && c.key === 'amount'}
                      type={c.type === 'text' ? 'text' : 'number'}
                      className={`w-full rounded-md border-0 bg-transparent px-1.5 py-1 text-[12.5px] focus:bg-brand-50 focus:outline-none ${c.key === 'amount' ? 'font-semibold text-ink' : 'text-ink-soft'}`} />
                  </td>
                ))}
                <td className="px-1 text-center"><button type="button" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))} className="text-ink-faint hover:text-red"><Icon name="close" size={14} /></button></td>
              </tr>
            ))}
          </tbody>
          {computeAmount && (
            <tfoot><tr className="border-t border-line bg-bg"><td colSpan={columns.length - 1} className="px-2.5 py-2 text-right text-[11px] font-semibold uppercase text-muted">Total</td>
              <td className="px-2.5 py-2 font-bold text-ink">₹{total.toLocaleString('en-IN')}</td><td /></tr></tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

export default function FormRenderer({ form }: { form: FormDef }) {
  const [data, setData] = React.useState<Record<string, any>>({});
  const [saved, setSaved] = React.useState<{ id: string; status: string } | null>(null);
  const set = (k: string, v: any) => { setData((d) => ({ ...d, [k]: v })); setSaved(null); };

  const submit = (status: 'Draft' | 'Submitted') => {
    const n = 100 + Math.floor(Math.random() * 899);
    setSaved({ id: form.series.replace('.YYYY.-', `2026-00${n}`), status });
  };

  return (
    <div className="space-y-4">
      {/* doc header */}
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon name={form.icon} size={20} /></span>
          <div>
            <div className="font-display text-[16px] font-semibold text-ink">{form.name}</div>
            <div className="text-[11px] text-muted">Series <span className="font-mono">{form.series}</span>{form.source && <> · from <b className="text-ink-soft">{form.source}</b></>}</div>
          </div>
        </div>
        <span className="pill" style={{ background: '#f1f5f9', color: '#64748b' }}>● Draft</span>
      </div>

      {saved && (
        <div className="flex items-center gap-2.5 rounded-xl border border-green/30 bg-green-bg px-4 py-3 text-[13px] font-medium text-green">
          <Icon name="check" size={16} /> {form.name} <span className="font-mono">{saved.id}</span> {saved.status === 'Draft' ? 'saved as Draft' : 'submitted for approval'}.
          <span className="ml-1 font-normal text-ink-soft">(demo — no backend; wire to the DMF system to persist)</span>
        </div>
      )}

      {form.sections.map((sec) => (
        <div key={sec.title} className="card p-5">
          <div className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">{sec.title}</div>
          <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
            {sec.fields.map((f) => (
              <div key={f.name} className={f.col === 2 || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <Field def={f} value={data[f.name]} onChange={(v) => set(f.name, v)} />
              </div>
            ))}
          </div>
        </div>
      ))}

      {form.items && <div className="card p-5"><ItemsTable label={form.items.label} columns={form.items.columns} computeAmount={form.items.computeAmount} /></div>}

      {form.photos && (
        <div className="card p-5">
          <div className="mb-1 text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Delivery photos (geo-tagged)</div>
          <div className="mb-3 text-[12px] text-ink-soft">Attach up to 3 site photos with GPS — proof of delivery at destination.</div>
          <PhotoUpload />
        </div>
      )}

      <div className="sticky bottom-3 z-10 flex items-center justify-end gap-2 rounded-xl border border-line bg-white/90 p-3 shadow-card backdrop-blur">
        <button type="button" onClick={() => submit('Draft')} className="btn-ghost">Save Draft</button>
        <button type="button" onClick={() => submit('Submitted')} className="btn-primary"><Icon name="check" size={16} /> Submit for approval</button>
      </div>
    </div>
  );
}
