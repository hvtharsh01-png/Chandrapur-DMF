'use client';
import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Shell from '@/components/Shell';
import { DmfMark } from '@/lib/icons';

function Splash() {
  return (
    <div className="grid min-h-screen place-items-center" style={{ background: 'linear-gradient(120deg, #eef5ff 0%, #d9e8ff 55%, #b6d3fb 100%)' }}>
      <div className="flex flex-col items-center gap-4" role="status" aria-label="Loading">
        <div className="relative grid h-24 w-24 place-items-center">
          <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#144a9c]/20 border-t-[#f97316]" />
          <DmfMark size={72} />
        </div>
        <div className="text-center leading-tight">
          <div className="font-display text-[15px] font-semibold text-brand-800">District Mineral Foundation, Chandrapur</div>
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">Loading portal…</div>
        </div>
      </div>
    </div>
  );
}

// Gates the whole app: the login page renders full-screen; every other route requires auth.
export default function AppFrame({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '/';
  const norm = path !== '/' && path.endsWith('/') ? path.slice(0, -1) : path;
  const isLogin = norm === '/login';
  const { authed, ready } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!ready) return;
    if (!authed && !isLogin) router.replace('/login');
    else if (authed && isLogin) router.replace('/');
  }, [ready, authed, isLogin, router]);

  if (isLogin) return <>{children}</>;
  if (!ready) return <Splash />;
  if (!authed) return <Splash />;
  return <Shell>{children}</Shell>;
}
