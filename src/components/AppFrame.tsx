'use client';
import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Shell from '@/components/Shell';

function Splash() {
  return (
    <div className="grid min-h-screen place-items-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold/40 border-t-gold-deep" />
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
