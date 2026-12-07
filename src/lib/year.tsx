'use client';
import * as React from 'react';
import { getData, FY_OPTIONS, type Dataset } from '@/lib/data';

const KEY = 'cdmf_fy';
const Ctx = React.createContext<{ fy: string; setFy: (v: string) => void }>({ fy: 'all', setFy: () => {} });

/** Holds the selected financial year for the whole portal (remembered for the browser session). */
export function YearProvider({ children }: { children: React.ReactNode }) {
  const [fy, setState] = React.useState('all');
  React.useEffect(() => {
    try { const v = sessionStorage.getItem(KEY); if (v && FY_OPTIONS.includes(v)) setState(v); } catch { /* storage unavailable */ }
  }, []);
  const setFy = React.useCallback((v: string) => {
    setState(v);
    try { sessionStorage.setItem(KEY, v); } catch { /* ignore */ }
  }, []);
  return <Ctx.Provider value={{ fy, setFy }}>{children}</Ctx.Provider>;
}

export const useYear = () => React.useContext(Ctx);

/** The dataset for the selected financial year. */
export function useData(): Dataset {
  const { fy } = useYear();
  return React.useMemo(() => getData(fy), [fy]);
}

/** Filter bar shown above the pages the year applies to. */
export function YearBar() {
  const { fy, setFy } = useYear();
  const d = useData();
  return (
    <div className="card mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
      <label htmlFor="fy" className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Financial year</label>
      <select id="fy" value={fy} onChange={(e) => setFy(e.target.value)} className="focusable control-border min-w-[150px] cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold text-ink">
        <option value="all">All years</option>
        {FY_OPTIONS.map((y) => <option key={y} value={y}>FY {y}</option>)}
      </select>
      <span className="text-[12px] text-ink-soft">
        {d.STATE.works.total.toLocaleString('en-IN')} projects · ₹{d.STATE.cumulative.toLocaleString('en-IN', { maximumFractionDigits: 0 })} Cr sanctioned
        {fy === 'all' ? '' : ` in FY ${fy}`}
      </span>
      {fy !== 'all' && <button onClick={() => setFy('all')} className="ml-auto text-[12px] font-semibold text-gold-deep hover:underline">Clear filter</button>}
    </div>
  );
}
