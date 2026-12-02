'use client';
import * as React from 'react';
import Link from 'next/link';
import { FORMS, FORM_ORDER } from '@/lib/procurementForms';
import FormRenderer from '@/components/FormKit';
import { Segmented } from '@/components/ui';
import { Icon } from '@/lib/icons';

const LABELS: Record<string, string> = { mr: 'Material Request', rfq: 'Request for Quotation', po: 'Purchase Order', pr: 'Purchase Receipt' };

export default function NewProcurementPage() {
  const [key, setKey] = React.useState('mr');
  React.useEffect(() => {
    const h = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
    if (h && FORMS[h]) setKey(h);
  }, []);
  const form = FORMS[key];
  const opts = FORM_ORDER.map((k) => ({ value: k, label: LABELS[k] }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/procurement" className="btn-ghost text-[12px]"><Icon name="chevronRight" size={14} className="rotate-180" /> Back to procurement</Link>
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="hidden text-[11px] text-muted sm:inline">New:</span>
          <Segmented options={opts} value={key} onChange={(v) => { setKey(v); if (typeof window !== 'undefined') window.history.replaceState(null, '', `#${v}`); }} />
        </div>
      </div>
      <FormRenderer key={key} form={form} />
    </div>
  );
}
