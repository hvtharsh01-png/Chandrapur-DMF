'use client';
import * as React from 'react';
import { motion, animate, AnimatePresence } from 'framer-motion';
import { Icon } from '@/lib/icons';

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Count-up that can never get stuck on 0: it starts at (almost) the real value, so static HTML, background tabs
 *  and reduced-motion users all see the true figure; the animation is a short flourish on top. */
export function AnimatedNumber({ value, format }: { value: number; format?: (n: number) => string }) {
  const [d, setD] = React.useState(value);
  React.useEffect(() => {
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || document.visibilityState === 'hidden') { setD(value); return; }
    setD(value * 0.82);
    const controls = animate(value * 0.82, value, { duration: 0.7, ease: EASE, onUpdate: (v) => setD(v) });
    const settle = window.setTimeout(() => setD(value), 1000); // safety net if animation frames are throttled
    return () => { controls.stop(); window.clearTimeout(settle); };
  }, [value]);
  return <>{format ? format(d) : Math.round(d).toLocaleString('en-IN')}</>;
}

export function Card({ className = '', children, hover = false, style }: { className?: string; children: React.ReactNode; hover?: boolean; style?: React.CSSProperties }) {
  return <div style={style} className={`card ${hover ? 'lift-on-hover' : ''} ${className}`}>{children}</div>;
}

export function SectionHeading({ eyebrow, title, sub, action }: { eyebrow?: string; title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="label-eyebrow mb-1">{eyebrow}</div>}
        <h2 className="font-display text-xl font-semibold leading-tight text-ink sm:text-2xl">{title}</h2>
        {sub && <p className="mt-1 max-w-2xl text-sm text-ink-soft">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Select({ value, onChange, options, placeholder }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder?: string }) {
  return (
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="focusable control-border min-w-[9rem] cursor-pointer appearance-none rounded-lg py-2 pl-3 pr-9 text-sm font-medium text-ink">
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted"><Icon name="chevronDown" size={16} /></span>
    </div>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string; icon?: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-line bg-white p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button key={o.value} onClick={() => onChange(o.value)}
            className={`focusable relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${active ? 'text-brand-700' : 'text-muted hover:text-ink-soft'}`}>
            {active && <motion.span layoutId={`seg-${options.map((x) => x.value).join('')}`} className="absolute inset-0 rounded-lg bg-brand-50 ring-1 ring-brand-200" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            {o.icon && <span className="relative z-10"><Icon name={o.icon} size={15} /></span>}
            <span className="relative z-10">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ProgressRing({ pct, size = 60, stroke = 7, color = '#1d63c8', label }: { pct: number; size?: number; stroke?: number; color?: string; label?: React.ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.min(100, pct) / 100);
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(46,46,56,0.08)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: off }} transition={{ duration: 1, ease: EASE }} />
      </svg>
      <div className="absolute text-center leading-none">{label}</div>
    </div>
  );
}

export function Meter({ label, pct, right, color = '#1d63c8', onClick, active }: { label: React.ReactNode; pct: number; right?: React.ReactNode; color?: string; onClick?: () => void; active?: boolean }) {
  return (
    <button onClick={onClick} className={`focusable group w-full rounded-xl px-3 py-2.5 text-left transition-colors ${onClick ? 'hover:bg-ink/[0.03]' : ''} ${active ? 'bg-ink/[0.04]' : ''}`}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="truncate text-sm font-medium text-ink">{label}</span>
        {right && <span className="shrink-0 text-sm tabular-nums text-ink-soft">{right}</span>}
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-ink/[0.07]">
        <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} whileInView={{ width: `${Math.min(100, pct)}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }} />
      </div>
    </button>
  );
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="grid place-items-center py-32 text-center">
      <div className="relative mb-4 h-12 w-12">
        <span className="absolute inset-0 rounded-full border-2 border-ink/10" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-brand-600" />
      </div>
      <p className="text-sm text-ink-soft">{label}</p>
    </div>
  );
}

export function EmptyState({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="grid place-items-center py-16 text-center">
      <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-ink/5 text-muted"><Icon name="search" /></div>
      <p className="font-medium text-ink">{title}</p>
      {sub && <p className="mt-1 max-w-md text-sm text-ink-soft">{sub}</p>}
    </div>
  );
}

export function Donut({ segments, size = 180, thickness = 28, center }: { segments: { name?: string; value: number; color: string }[]; size?: number; thickness?: number; center?: React.ReactNode }) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let acc = 0;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(46,46,56,0.06)" strokeWidth={thickness} />
        {segments.map((s, i) => {
          const frac = s.value / total;
          const dash = c * frac;
          const off = -acc * c;
          acc += frac;
          return <motion.circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={thickness}
            strokeDasharray={`${dash} ${c - dash}`} initial={{ strokeDashoffset: off + c }} animate={{ strokeDashoffset: off }}
            transition={{ duration: 0.9, ease: EASE, delay: i * 0.05 }} />;
        })}
      </svg>
      {center && <div className="absolute inset-0 grid place-items-center text-center">{center}</div>}
    </div>
  );
}

export { motion, AnimatePresence };
