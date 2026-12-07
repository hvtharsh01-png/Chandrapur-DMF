'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { DmfMark } from '@/lib/icons';
import { DISTRICTS, STATE } from '@/lib/data';
import { crore } from '@/lib/format';
import outline from '@/lib/data/chandrapur_outline.json';

/** Chandrapur district boundary + block dots, projected to an SVG box. */
function DistrictArt() {
  const ring: number[][] = (outline as any).features[0].geometry.coordinates[0];
  const lngs = ring.map((p) => p[0]), lats = ring.map((p) => p[1]);
  const minX = Math.min(...lngs), maxX = Math.max(...lngs), minY = Math.min(...lats), maxY = Math.max(...lats);
  const k = Math.cos(((minY + maxY) / 2) * Math.PI / 180);
  const W = 520, H = ((maxY - minY) / ((maxX - minX) * k)) * W;
  const px = (lng: number) => ((lng - minX) / (maxX - minX)) * W;
  const py = (lat: number) => H - ((lat - minY) / (maxY - minY)) * H;
  const d = ring.map((p, i) => `${i ? 'L' : 'M'}${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(' ') + 'Z';
  const maxS = Math.max(...DISTRICTS.map((t) => t.cumulative));
  return (
    <svg viewBox={`-20 -20 ${W + 40} ${H + 40}`} className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d9e8ff" /><stop offset="1" stopColor="#8fbbf7" /></linearGradient>
        <filter id="ds" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#081b45" floodOpacity="0.28" /></filter>
      </defs>
      <path d={d} fill="url(#dg)" stroke="#144a9c" strokeWidth="2.5" strokeLinejoin="round" filter="url(#ds)" />
      {DISTRICTS.map((t) => {
        const r = 4 + 16 * Math.sqrt(t.cumulative / maxS);
        return (
          <g key={t.id}>
            <circle cx={px(t.lng)} cy={py(t.lat)} r={r} fill="#f97316" fillOpacity="0.8" stroke="#fff" strokeWidth="1.5" />
            <text x={px(t.lng)} y={py(t.lat) - r - 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="#081b45">{t.name}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [user, setUser] = React.useState('admin');
  const [pass, setPass] = React.useState('dmf2026');
  const [show, setShow] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (login(user, pass)) router.replace('/');
    else { setError(true); setBusy(false); }
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden" style={{ background: 'linear-gradient(120deg, #eef5ff 0%, #d9e8ff 45%, #b6d3fb 100%)' }}>
      {/* branding + map art — left / centre */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[62%] lg:block">
        <div className="absolute left-[5%] top-[7%] max-w-[46%]">
          <DmfMark size={96} className="mb-5 rounded-full bg-white p-1.5 shadow-[0_18px_40px_-14px_rgba(8,27,69,0.55)] ring-4 ring-white/80" />
          <div className="font-display text-[15px] font-semibold uppercase tracking-[0.3em] text-brand-700">Maharashtra</div>
          <div className="mt-1 font-display text-[clamp(30px,3.7vw,62px)] font-extrabold leading-[1] tracking-tight text-brand-800">DISTRICT MINERAL<br />FOUNDATION<br /><span style={{ color: '#f97316' }}>CHANDRAPUR</span></div>
          <div className="mt-3 text-[13px] font-semibold uppercase tracking-[0.18em] text-brand-700">For a stronger, inclusive and greener Chandrapur</div>
          <p className="mt-5 max-w-[440px] text-[14px] leading-relaxed text-ink-soft">Monitoring {STATE.works.total.toLocaleString('en-IN')} DMF projects worth {crore(STATE.cumulative)} across {STATE.blocks} blocks — built on National DMF Portal data.</p>
        </div>
        <div className="absolute bottom-[5%] right-[2%] top-[34%] w-[56%]"><DistrictArt /></div>
      </div>

      {/* translucent glass login card — right side */}
      <section className="relative z-10 flex min-h-screen items-center justify-center px-6 py-12 sm:px-10 lg:justify-end lg:pr-[7%] xl:pr-[10%]">
        <div className="login-in w-full max-w-[420px] rounded-[26px] p-7 sm:p-9"
          style={{
            background: 'rgba(255,255,255,0.55)',
            backdropFilter: 'blur(30px) saturate(150%)',
            WebkitBackdropFilter: 'blur(30px) saturate(150%)',
            border: '1.5px solid rgba(20,74,156,0.55)',
            boxShadow: '0 36px 80px -24px rgba(15,23,42,0.55), inset 0 1px 0 rgba(255,255,255,0.8)',
          }}>
          <div className="mb-5 flex items-center gap-3">
            <DmfMark size={54} />
            <div className="leading-tight">
              <div className="font-display text-[14px] font-semibold leading-snug text-ink">District Mineral Foundation, Chandrapur</div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">Government of Maharashtra</div>
            </div>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">Secure access</p>
          <h1 className="mt-1 font-display text-[26px] font-semibold leading-tight text-ink">Sign in to continue</h1>
          <p className="mt-1 text-sm text-ink-soft">DMF officials — Governing Council, Managing Committee & Project Management Unit.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="username" className="label-eyebrow mb-1.5 block text-ink-soft">Username</label>
              <input id="username" value={user} onChange={(e) => { setUser(e.target.value); setError(false); }} autoFocus autoComplete="username" placeholder="admin"
                className="focusable w-full rounded-lg border-0 bg-white/80 px-3.5 py-2.5 text-sm text-ink ring-1 ring-inset ring-white/70 placeholder:text-ink-faint focus:bg-white focus:ring-2 focus:ring-brand-600" />
            </div>
            <div>
              <label htmlFor="password" className="label-eyebrow mb-1.5 block text-ink-soft">Password</label>
              <div className="relative">
                <input id="password" value={pass} onChange={(e) => { setPass(e.target.value); setError(false); }} type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••"
                  className="focusable w-full rounded-lg border-0 bg-white/80 px-3.5 py-2.5 pr-16 text-sm text-ink ring-1 ring-inset ring-white/70 placeholder:text-ink-faint focus:bg-white focus:ring-2 focus:ring-brand-600" />
                <button type="button" onClick={() => setShow((s) => !s)} className="focusable absolute right-1.5 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink">{show ? 'Hide' : 'Show'}</button>
              </div>
            </div>

            {error && <div className="rounded-lg bg-red-bg/90 px-3 py-2 text-[13px] font-medium text-red ring-1 ring-red/20">Incorrect username or password.</div>}

            <button type="submit" disabled={busy} className="btn-primary w-full py-2.5 shadow-lg">{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>

          <div className="mt-5 rounded-lg bg-white/60 px-3 py-2.5 text-center text-[11.5px] text-ink-soft ring-1 ring-white/60">
            Demo access — <span className="font-semibold text-ink">admin</span> / <span className="font-semibold text-ink">dmf2026</span>
          </div>
          <p className="mt-4 text-center text-[11px] leading-relaxed text-ink/70">Authorised access only · District Mineral Foundation, Chandrapur, Maharashtra</p>
        </div>
      </section>
    </main>
  );
}
