'use client';
import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Icon } from '@/lib/icons';
import { C, RAG, type Rag } from '@/lib/theme';
import type { Tier } from '@/lib/data/types';
import { AnimatedNumber, EASE } from './ui';

// Pastel + skeuomorphic KPI tiles — light gradient of each shade, dark text, soft tactile depth, azure frame.
const KPI_BLUE = '#b6d3fb'; // section/tile border — light azure
const GRAD: Record<string, { from: string; to: string; text: string; deep: string }> = {
  gold: { from: '#fff7ed', to: '#ffe6cc', text: '#9a3412', deep: '#ea580c' },   // orange accent
  green: { from: '#ecfdf5', to: '#d7f5e6', text: '#065f46', deep: '#059669' },  // emerald
  amber: { from: '#fffbeb', to: '#fdeecb', text: '#92400e', deep: '#d97706' },  // amber
  red: { from: '#fff1f3', to: '#ffe0e6', text: '#9f1239', deep: '#e11d48' },    // rose
  blue: { from: '#eef5ff', to: '#d9e8ff', text: '#0e2f6b', deep: '#1d63c8' },   // brand blue
  ink: { from: '#f8fafc', to: '#eaeff5', text: '#334155', deep: '#475569' },    // slate
  violet: { from: '#eef2ff', to: '#dde5ff', text: '#1e3a8a', deep: '#2f5fe0' }, // indigo-blue
  teal: { from: '#f0fdfa', to: '#d4f6ef', text: '#115e59', deep: '#0d9488' },   // teal
};

/** Headline KPI tile — light pastel gradient, skeuomorphic depth, blue frame. Clickable when `href`/`onClick` given. */
export function Kpi({ label, value, sub, tone = 'gold', icon = 'spark', href, onClick }: {
  label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: keyof typeof GRAD; icon?: string; href?: string; onClick?: () => void;
}) {
  const g = GRAD[tone] ?? GRAD.gold;
  const clickable = !!(href || onClick);
  const inner = (
    <div className={`lift-on-hover relative h-full overflow-hidden rounded-2xl p-5 text-left ${clickable ? 'cursor-pointer' : ''}`}
      style={{
        background: `linear-gradient(145deg, ${g.from} 0%, ${g.to} 100%)`,
        border: `1.5px solid ${KPI_BLUE}`,
        boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.9), inset 0 -10px 22px -18px rgba(15,23,42,0.18), 0 1px 1px rgba(15,23,42,0.04), 0 14px 30px -16px rgba(20,74,156,0.30)',
        color: g.text,
      }}>
      {/* glossy top sheen + decorative wave (skeuomorphic) */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.55), transparent)' }} />
      <svg aria-hidden className="pointer-events-none absolute -bottom-6 -left-2 h-20 w-[110%] opacity-70" viewBox="0 0 400 80" preserveAspectRatio="none">
        <path d="M0,40 C80,10 160,70 240,40 C320,15 380,55 400,40 L400,80 L0,80 Z" fill={`${g.deep}1f`} />
        <path d="M0,55 C100,30 180,80 280,50 C340,32 380,60 400,55 L400,80 L0,80 Z" fill={`${g.deep}14`} />
      </svg>
      <div className="relative mb-3 flex items-start justify-between gap-2">
        <p className="min-h-[28px] text-[12px] font-extrabold uppercase leading-snug tracking-[0.1em]" style={{ color: g.text }}>{label}</p>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{ background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.85)', boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.9), 0 2px 5px rgba(15,23,42,0.14)', color: g.deep }}>
          <Icon name={icon} size={17} strokeWidth={1.95} />
        </span>
      </div>
      <p className="stat-num relative text-[1.9rem] font-extrabold leading-[1.05] tracking-tight" style={{ color: g.deep }}>{value}</p>
      {sub && <p className="relative mt-2 text-[12.5px] font-semibold" style={{ color: g.text, opacity: 0.82 }}>{sub}</p>}
      {clickable && <span className="absolute bottom-3.5 right-3.5 opacity-45 transition-opacity group-hover/kpi:opacity-90" style={{ color: g.deep }}><Icon name="arrowUpRight" size={15} /></span>}
    </div>
  );
  if (href) return <Link href={href} className="group/kpi block h-full">{inner}</Link>;
  if (onClick) return <button onClick={onClick} className="group/kpi block h-full w-full">{inner}</button>;
  return inner;
}

export function KpiNum({ n, prefix = '', suffix = '', format }: { n: number; prefix?: string; suffix?: string; format?: (x: number) => string }) {
  return <>{prefix}<AnimatedNumber value={n} format={format} />{suffix}</>;
}

/** RAG status pill. */
export function RagPill({ rag, label }: { rag: Rag; label?: string }) {
  const r = RAG[rag];
  return (
    <span className="pill" style={{ background: r.bg, color: r.fg }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'currentColor' }} />
      {label ?? r.label}
    </span>
  );
}

export function TierBadge({ tier, withRange = false }: { tier: Tier; withRange?: boolean }) {
  const map: Record<Tier, { bg: string; fg: string; range: string }> = {
    A: { bg: '#1d63c8', fg: '#fff', range: '> ₹100 Cr' },
    B: { bg: '#d9e8ff', fg: '#144a9c', range: '₹60–100 Cr' },
    C: { bg: '#f1f5f9', fg: '#64748b', range: '< ₹60 Cr' },
  };
  const m = map[tier];
  return (
    <span className="pill" style={{ background: m.bg, color: m.fg }}>
      Tier {tier}{withRange && <span className="font-normal opacity-80">· {m.range}</span>}
    </span>
  );
}

/** Semicircle gauge with optional floor marker (e.g. the 70% line). */
export function Gauge({ value, max = 100, color = C.gold, floor, suffix = '%', size = 200 }: {
  value: number; max?: number; color?: string; floor?: number; suffix?: string; size?: number;
}) {
  const h = size * 0.58, cx = size / 2, cy = size * 0.52, r = size * 0.41, sw = size * 0.08;
  const f = Math.max(0, Math.min(1, value / max));
  const L = Math.PI * r;
  const d = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  let tick = null;
  if (floor != null) {
    const a = Math.PI * (1 - floor / max);
    const tx = cx + r * Math.cos(a), ty = cy - r * Math.sin(a);
    tick = <circle cx={tx} cy={ty} r={3.6} fill={C.ink} />;
  }
  return (
    <svg viewBox={`0 0 ${size} ${h}`} style={{ width: '100%', height: 'auto', maxHeight: 150, display: 'block' }}>
      <path d={d} fill="none" stroke="#EEF0F3" strokeWidth={sw} strokeLinecap="round" />
      <motion.path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round"
        strokeDasharray={`${L} ${L + 6}`} initial={{ strokeDashoffset: L }} animate={{ strokeDashoffset: L - f * L }} transition={{ duration: 1, ease: EASE }} />
      {tick}
      <text x={cx} y={cy - size * 0.05} textAnchor="middle" fontSize={size * 0.15} fontWeight="700" fill={C.ink}>{Math.round(value)}{suffix}</text>
    </svg>
  );
}

/** Four-gate indicator: Detailed Project Report → Funds → Advance → Completed. */
export function FourGate({ dpr, fund, advance, done }: { dpr: number; fund: number; advance: number; done: number }) {
  const gates = [['Detailed Project Report', dpr], ['Funds', fund], ['Advance', advance], ['Completed', done]] as const;
  return (
    <div className="flex items-center gap-1">
      {gates.map(([lbl, v], i) => {
        const style = v === 2 ? { background: C.greenBg, color: C.green } : v === 1 ? { background: C.brandSoft, color: C.brandDeep } : { background: '#f1f5f9', color: '#94a3b8' };
        return (
          <React.Fragment key={lbl}>
            <span className="grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold" style={style} title={`${lbl}: ${v === 2 ? 'cleared' : v === 1 ? 'at this gate' : 'not reached'}`}>
              {v === 2 ? '✓' : v === 1 ? '•' : '–'}
            </span>
            {i < 3 && <span className="h-px w-2.5" style={{ background: C.line }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/** Small stat block (number over label). */
export function StatBox({ n, label, color = C.ink }: { n: React.ReactNode; label: string; color?: string }) {
  return (
    <div className="rounded-xl bg-bg px-3 py-2.5 text-center">
      <div className="font-display text-[17px] font-bold leading-none" style={{ color }}>{n}</div>
      <div className="mt-1 text-[10px] text-muted">{label}</div>
    </div>
  );
}

/** Section heading bar (gold-underlined slate). */
export function Bar({ children, gold = false }: { children: React.ReactNode; gold?: boolean }) {
  return <div className={`section-header ${gold ? 'section-header-gold' : ''}`}>{children}</div>;
}
