import * as React from 'react';
import { MANDATES, TOTAL_CHECKS } from '@/lib/data';
import { C } from '@/lib/theme';

/**
 * "How compliance is scored" — the 10 PMKKKY-2024 mandates with ALL 23 checkpoints listed in full.
 * Mandates computable from the National DMF Portal's project records are flagged "computed";
 * the rest are "pending" until the District Mineral Foundation, Chandrapur supplies its records.
 */
const COMPUTED = new Set([1, 7]);

export function MandateMethod() {
  return (
    <div className="px-5 py-4">
      <p className="text-[12.5px] leading-relaxed text-ink-soft">
        The District Mineral Foundation, Chandrapur and each block are checked against the <b className="text-ink">10 mandates</b> of PMKKKY 2024 — <b className="text-ink">{TOTAL_CHECKS} compliance checkpoints</b> in all. A unit earns <b className="text-ink">1 point</b> for each checkpoint it has <b className="text-ink">complied</b> (or partially complied) with. Because only some checkpoints can be proven from portal data, the score is shown as <b className="text-ink">met ÷ assessed</b>, never ÷ {TOTAL_CHECKS}.
      </p>

      <div className="mt-4 grid gap-2.5 lg:grid-cols-2">
        {MANDATES.map((m) => {
          const computed = COMPUTED.has(m.n);
          return (
            <div key={m.n} className="rounded-xl border border-line bg-bg p-3.5">
              <div className="flex items-center gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: C.brand }}>{m.n}</span>
                <div className="text-[12.5px] font-semibold leading-snug text-ink">{m.name}</div>
                <span className="ml-auto shrink-0 text-[10px] font-semibold uppercase tracking-wide" style={{ color: computed ? C.brand : '#94a3b8' }}>{computed ? 'computed' : 'pending'}</span>
              </div>
              <ul className="mt-2 space-y-1.5 pl-[34px]">
                {m.checks.map((chk, i) => (
                  <li key={i} className="flex gap-2 text-[11.5px] leading-snug text-ink-soft">
                    <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: computed ? C.brand : '#cbd5e1' }} />
                    <span>{chk}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl bg-brand-50 p-3 text-[11.5px] leading-relaxed text-ink-soft ring-1 ring-brand-100">
        <b className="text-brand-700">What is computed:</b> mandate 1 · checkpoint 1 (inferred — every Chandrapur project on the portal is tagged Direct or Indirect) and mandate 7 · both checkpoints (70% floors tested on ₹ sanctioned: ≥ 70% ok · 60–69% partial · &lt; 60% not met). All other checkpoints stay “pending” until the Trust reports them.
      </div>
    </div>
  );
}
