'use client';
import * as React from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon, DmfMark } from '@/lib/icons';
import { YearBar } from '@/lib/year';
import { useAuth } from '@/lib/auth';
import { getAlerts, avgCompliance } from '@/lib/alerts';
import { C } from '@/lib/theme';

function BellMenu() {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);
  const alerts = getAlerts();
  const comp = avgCompliance();
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative grid h-9 w-9 place-items-center rounded-full text-white transition-colors hover:bg-white/15" aria-label="Alerts">
        <Icon name="alert" size={18} />
        {alerts.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-[16px] place-items-center rounded-full bg-red px-1 text-[9px] font-bold text-white ring-2 ring-[#123f87]">{alerts.length}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.97 }} transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 z-[9999] w-80 overflow-hidden rounded-xl border border-line bg-white shadow-[0_18px_44px_-12px_rgba(8,27,69,0.45)]" style={{ top: 'calc(100% + 10px)' }}>
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-brand-600">Live alerts</div>
              <span className="pill" style={{ background: comp >= 70 ? C.greenBg : comp >= 50 ? C.amberBg : C.redBg, color: comp >= 70 ? C.green : comp >= 50 ? C.amber : C.red }}>{comp}/100 avg delivery score</span>
            </div>
            <div className="max-h-[360px] overflow-auto py-1">
              {alerts.length === 0 && <div className="px-4 py-6 text-center text-[12px] text-muted">No active alerts.</div>}
              {alerts.map((a, i) => (
                <Link key={i} href={a.href} onClick={() => setOpen(false)} className="flex items-start gap-2.5 px-4 py-2.5 transition-colors hover:bg-bg">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md text-[12px] font-bold" style={{ background: a.rag === 'bad' ? C.redBg : C.amberBg, color: a.rag === 'bad' ? C.red : C.amber }}>!</span>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold text-ink">{a.title}</span>
                    <span className="block text-[11px] text-muted">{a.sub}</span>
                  </span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const NAV = [
  { href: '/', label: 'District Command Centre', icon: 'command' },
  { href: '/compliance', label: 'Compliance Framework', icon: 'shield' },
  { href: '/districts', label: 'Blocks', icon: 'layers' },
  { href: '/map', label: 'GIS Map · Chandrapur → Block', icon: 'map' },
  { href: '/funds', label: 'Fund Flow', icon: 'rupee' },
  { href: '/works', label: 'Works Tracker', icon: 'works' },
  { href: '/interventions', label: 'Interventions', icon: 'spark' },
  { href: '/outcomes', label: 'Monitoring & Evaluation / Outcomes', icon: 'target' },
  { href: '/beneficiaries', label: 'Beneficiaries · Antyodaya / National Family Health Survey', icon: 'users' },
  { href: '/field', label: 'Field & Geo-tagging', icon: 'mappin' },
  { href: '/procurement', label: 'Procurement', icon: 'cart' },
];
const TITLES: Record<string, { t: string; s: string }> = {
  '/': { t: 'District Command Centre', s: 'Chandrapur, Maharashtra · National DMF Portal data' },
  '/compliance': { t: 'PMKKKY Compliance Framework', s: '10 mandates · 23 checkpoints · computed where the portal allows' },
  '/districts': { t: 'Blocks', s: '15 blocks of Chandrapur district' },
  '/map': { t: 'GIS Map — Chandrapur Blocks', s: 'District boundary · one marker per block' },
  '/works': { t: 'Works — Four-Gate Tracker', s: 'Detailed Project Report → Funds → Advance → Completed' },
  '/interventions': { t: 'Flagship Interventions', s: 'Real themes from the portal · with a proposed digital layer' },
  '/outcomes': { t: 'Monitoring & Evaluation / Outcomes', s: 'Output → outcome (OOMF, NITI Aayog)' },
  '/funds': { t: 'Fund Flow', s: 'Sanction → release → advance → utilisation' },
  '/beneficiaries': { t: 'Beneficiaries — Antyodaya & National Family Health Survey', s: 'Portal-reported reach · Antyodaya & health indicators (illustrative)' },
  '/field': { t: 'Field & Geo-tagging', s: 'Geo-tagged works · site photos · beneficiaries benefitted' },
  '/procurement': { t: 'Procurement', s: 'District Mineral Foundation, Chandrapur works & goods procurement' },
  '/procurement/new': { t: 'New Procurement Document', s: 'Material Request · Request for Quotation · PO · Receipt · Invoice' },
};

/** Pages whose figures follow the financial-year filter. */
const FY_PAGES = ['/', '/compliance', '/districts', '/map', '/funds', '/works', '/beneficiaries'];

const RAIL = 62;   // match the header bar's thickness
const OFFSET = 84; // rail left (14) + rail width (62) + 8px gap
const RAIL_GRADIENT = 'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, transparent 12%), linear-gradient(125deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 28%, transparent 55%), linear-gradient(180deg, #144a9c 0%, #0e2f6b 50%, #081b45 100%)';
const TIP_BG = 'linear-gradient(135deg, #144a9c 0%, #081b45 100%)';

function ProfileIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
}
function LogoutIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>;
}

/** Curtain-roll label that unrolls left→right beside the icon — the bar itself stays narrow. */
function Tip({ label }: { label: string }) {
  return (
    <span aria-hidden className="unfurl-tip pointer-events-none absolute" style={{ left: 'calc(100% + 10px)', top: '50%', transform: 'translateY(-50%)' }}>
      <span className="flex h-[38px] items-center whitespace-nowrap rounded-r-xl rounded-l-md pl-4 pr-5 text-[13px] font-semibold text-white" style={{ background: TIP_BG, boxShadow: '0 14px 30px -8px rgba(20,74,156,0.5)' }}>{label}</span>
    </span>
  );
}

/** Same curtain-roll label, but portalled to <body> and positioned beside its parent — so it is never clipped by the scrolling nav list. */
function FloatTip({ label }: { label: string }) {
  const anchor = React.useRef<HTMLSpanElement>(null);
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const el = anchor.current?.parentElement;
    if (!el) return;
    const show = () => { const r = el.getBoundingClientRect(); setPos({ x: r.right + 10, y: r.top + r.height / 2 }); requestAnimationFrame(() => setOpen(true)); };
    const hide = () => setOpen(false);
    el.addEventListener('mouseenter', show); el.addEventListener('mouseleave', hide);
    el.addEventListener('focus', show); el.addEventListener('blur', hide); el.addEventListener('click', hide);
    return () => { el.removeEventListener('mouseenter', show); el.removeEventListener('mouseleave', hide); el.removeEventListener('focus', show); el.removeEventListener('blur', hide); el.removeEventListener('click', hide); };
  }, []);
  return (
    <>
      <span ref={anchor} className="hidden" />
      {pos && createPortal(
        <span aria-hidden className={`unfurl-tip pointer-events-none fixed ${open ? 'is-open' : ''}`} style={{ left: pos.x, top: pos.y, transform: 'translateY(-50%)' }}>
          <span className="flex h-[38px] items-center whitespace-nowrap rounded-r-xl rounded-l-md pl-4 pr-5 text-[13px] font-semibold text-white" style={{ background: TIP_BG, boxShadow: '0 14px 30px -8px rgba(20,74,156,0.5)' }}>{label}</span>
        </span>,
        document.body,
      )}
    </>
  );
}

function ProfileMenu({ logout }: { logout: () => void }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);
  return (
    <div ref={ref} className="relative flex flex-col items-center">
      <button onClick={() => setOpen((o) => !o)} className="group relative flex items-center justify-center">
        <span className={`icon-tile flex h-11 w-11 items-center justify-center rounded-2xl text-white transition-all hover:ring-2 hover:ring-inset hover:ring-white/80 ${open ? 'ring-2 ring-inset ring-white/80' : ''}`} data-active="false">
          <ProfileIcon size={19} />
        </span>
        {!open && <Tip label="Account · Admin" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 16, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.95 }} transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="absolute z-[9999] w-44 overflow-hidden rounded-xl border border-line bg-white shadow-[0_16px_40px_-10px_rgba(8,27,69,0.35)]" style={{ bottom: 'calc(100% + 10px)', left: '50%', transform: 'translateX(-50%)' }}>
            <div className="py-1.5">
              <button onClick={() => setOpen(false)} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-bg"><ProfileIcon size={17} />Profile</button>
              <button onClick={() => { setOpen(false); logout(); }} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium text-red transition-colors hover:bg-red-bg"><LogoutIcon size={17} />Sign Out</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Rail() {
  const path = usePathname() || '/';
  const norm = path !== '/' && path.endsWith('/') ? path.slice(0, -1) : path;
  const { logout } = useAuth();
  const isActive = (href: string) => norm === href || (href !== '/' && norm.startsWith(href));
  return (
    <aside className="fixed z-[2000] hidden flex-col items-center overflow-visible md:flex"
      style={{ top: 14, left: 14, width: RAIL, height: 'calc(100vh - 28px)', background: RAIL_GRADIENT, borderRadius: 28, color: '#fff', boxShadow: '0 22px 50px -18px rgba(8,27,69,0.55), inset 0 1px 0 rgba(255,255,255,0.16)' }}>
      {/* logo 1 — DMF Trust emblem */}
      <Link href="/" className="group relative mb-1 mt-3 flex items-center justify-center rounded-full bg-white p-0.5 shadow-sm ring-2 ring-white/50">
        <DmfMark size={40} />
        <Tip label="District Mineral Foundation, Chandrapur" />
      </Link>
      <nav className="mt-2 flex w-full flex-col items-center gap-1.5 overflow-y-auto px-2 no-scrollbar">
        {NAV.map((it) => {
          const active = isActive(it.href);
          return (
            <Link key={it.href} href={it.href} className="group relative flex items-center justify-center" data-active={active}>
              <span className={`icon-tile flex h-11 w-11 items-center justify-center rounded-2xl transition-all ${active ? '' : 'text-white/85 hover:ring-2 hover:ring-inset hover:ring-white/80'}`}
                data-active={active}
                style={{ background: active ? '#ffffff' : 'transparent', color: active ? '#123f87' : undefined, boxShadow: active ? '0 0 0 2px #fb923c, 0 6px 18px -8px rgba(0,0,0,0.5)' : undefined }}>
                <Icon name={it.icon} size={20} strokeWidth={active ? 2.1 : 1.85} />
              </span>
              <FloatTip label={it.label} />
            </Link>
          );
        })}
      </nav>
      <div className="relative mb-4 mt-auto px-2"><ProfileMenu logout={logout} /></div>
    </aside>
  );
}

/** When the bundled National DMF Portal figures were captured (see src/lib/data/real.ts). */
const DATA_AS_OF = '2 Dec 2026';

function MenuIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></svg>;
}

/** Slide-out navigation for small screens (the icon rail is desktop-only). */
function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const path = usePathname() || '/';
  const norm = path !== '/' && path.endsWith('/') ? path.slice(0, -1) : path;
  const { logout } = useAuth();
  const isActive = (href: string) => norm === href || (href !== '/' && norm.startsWith(href));
  React.useEffect(() => { onClose(); /* close on route change */ }, [norm]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', esc); };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="ov" className="fixed inset-0 z-[3000] bg-[#081b45]/55 backdrop-blur-sm md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.nav key="dr" aria-label="Main navigation" className="fixed bottom-0 left-0 top-0 z-[3001] flex w-[290px] max-w-[86vw] flex-col text-white md:hidden"
            style={{ background: RAIL_GRADIENT, borderTopRightRadius: 28, borderBottomRightRadius: 28, boxShadow: '0 22px 50px -10px rgba(8,27,69,0.6)' }}
            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'tween', duration: 0.24, ease: 'easeOut' }}>
            <div className="flex items-center gap-3 px-5 pb-3 pt-5">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white p-0.5"><DmfMark size={44} /></span>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate font-display text-[15px] font-semibold">District Mineral Foundation, Chandrapur</div>
                <div className="truncate text-[11px] text-white/70">Government of Maharashtra</div>
              </div>
              <button onClick={onClose} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-full text-white/80 hover:bg-white/15">✕</button>
            </div>
            <div className="mx-5 h-[3px] w-12 rounded-full bg-[#f97316]" />
            <div className="mt-3 flex-1 space-y-1 overflow-y-auto px-3 pb-3">
              {NAV.map((it) => {
                const active = isActive(it.href);
                return (
                  <Link key={it.href} href={it.href} className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-[14px] font-medium transition-colors ${active ? 'bg-white text-[#123f87]' : 'text-white/90 hover:bg-white/10'}`}
                    style={active ? { boxShadow: '0 0 0 2px #fb923c' } : undefined}>
                    <Icon name={it.icon} size={19} strokeWidth={active ? 2.1 : 1.85} />
                    <span className="leading-snug">{it.label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="border-t border-white/15 p-3">
              <button onClick={() => { onClose(); logout(); }} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-[14px] font-medium text-white/90 hover:bg-white/10"><LogoutIcon size={19} />Sign out</button>
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}

/** Slim banner when the browser loses its connection — the app keeps working from the bundled portal snapshot. */
function OfflineBanner() {
  const [online, setOnline] = React.useState(true);
  React.useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener('online', sync); window.addEventListener('offline', sync);
    return () => { window.removeEventListener('online', sync); window.removeEventListener('offline', sync); };
  }, []);
  if (online) return null;
  return (
    <div role="status" className="mb-4 flex items-start gap-3 rounded-2xl border border-[#fdba74] bg-[#fff7ed] px-4 py-3 text-[12.5px] text-[#9a3412]">
      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#f97316] text-[11px] font-bold text-white">!</span>
      <div><b>You&rsquo;re offline.</b> Everything shown comes from the saved portal snapshot ({DATA_AS_OF}) and keeps working. Map tiles and web fonts need a connection and may be missing until you&rsquo;re back online.</div>
    </div>
  );
}

/** "Data as of" chip — makes the source and freshness of every number visible. */
function FreshnessChip() {
  const tip = `Source: National DMF Portal (dmfindia.mines.gov.in)\nProject records captured: ${DATA_AS_OF}\nDistrict table updated: 04/11/2026\nMaharashtra collection figures as on: 31/12/2023`;
  return (
    <span title={tip} className="hidden items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-semibold text-white/90 ring-1 ring-white/20 lg:inline-flex">
      <span className="h-1.5 w-1.5 rounded-full bg-[#fb923c] shadow-[0_0_0_3px_rgba(251,146,60,0.25)]" />
      Portal data · {DATA_AS_OF}
    </span>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '/';
  const norm = path !== '/' && path.endsWith('/') ? path.slice(0, -1) : path;
  const title = TITLES[norm] ?? TITLES['/'];
  const [drawer, setDrawer] = React.useState(false);
  const closeDrawer = React.useCallback(() => setDrawer(false), []);
  return (
    <div className="app-bg min-h-screen">
      <a href="#main" className="sr-only z-[5000] rounded-lg bg-white px-3 py-2 text-sm font-semibold text-brand-700 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
      <Rail />
      <MobileDrawer open={drawer} onClose={closeDrawer} />
      <div className="md:ml-[84px]">
        <div className="fixed left-0 right-0 top-0 z-30 px-3 pb-2 pt-3 md:left-[84px] md:px-4 md:pt-4">
          <header className="flex items-center justify-between gap-3 px-3 py-2.5 sm:px-4"
            style={{ borderRadius: 20, background: 'linear-gradient(120deg, #144a9c 0%, #0e2f6b 58%, #081b45 100%)', border: '1.5px solid #b6d3fb', borderBottom: '3px solid #f97316', boxShadow: '0 14px 30px -14px rgba(8,27,69,0.45)' }}>
            <div className="flex min-w-0 items-center gap-3">
              <button onClick={() => setDrawer(true)} aria-label="Open menu" aria-expanded={drawer} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white hover:bg-white/15 md:hidden"><MenuIcon /></button>
              {/* official emblem */}
              <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-full bg-white p-0.5 md:grid">
                <DmfMark size={40} />
              </span>
              <span className="hidden h-8 w-px bg-white/25 md:block" />
              <div className="min-w-0">
                <h1 className="truncate font-display text-[14px] font-semibold tracking-tight text-white sm:text-[15px]"><span className="sm:hidden">District Mineral Foundation, Chandrapur</span><span className="hidden sm:inline">District Mineral Foundation, Chandrapur</span></h1>
                <div className="truncate text-[11.5px] font-medium text-white/80">{title.t}</div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <FreshnessChip />
              <BellMenu />
              <div className="grid h-9 w-9 place-items-center rounded-full bg-white text-sm font-bold text-brand-700 shadow-sm">A</div>
            </div>
          </header>
        </div>
        <main id="main" className="max-w-[1540px] px-3 pb-14 pt-[88px] sm:px-6 md:pt-[96px] lg:px-8">
          <OfflineBanner />
          {FY_PAGES.includes(norm) && <YearBar />}
          <div key={norm} className="page-in">
              {children}
          </div>
        </main>
      </div>
    </div>
  );
}
