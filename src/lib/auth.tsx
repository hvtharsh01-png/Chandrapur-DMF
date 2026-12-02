'use client';
import * as React from 'react';

// Soft, client-side gate for a local/offline MIS demo — credentials live in the
// bundle, so this is NOT real security. It keeps casual users out and gives the
// portal a login screen. Swap in a real auth backend (SSO / e-Kosh / NIC) before
// this goes online.
const KEY = 'cdmf_auth_v1';
const USERNAME = 'admin';
const PASSWORD = 'dmf2026';

interface AuthState {
  authed: boolean;
  ready: boolean;
  login: (user: string, pass: string) => boolean;
  logout: () => void;
}
const Ctx = React.createContext<AuthState>({ authed: false, ready: false, login: () => false, logout: () => {} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = React.useState(false);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    try { setAuthed(sessionStorage.getItem(KEY) === '1'); } catch { /* sessionStorage unavailable */ }
    setReady(true);
  }, []);

  const login = React.useCallback((user: string, pass: string) => {
    if (user.trim().toLowerCase() === USERNAME && pass === PASSWORD) {
      try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
      setAuthed(true);
      return true;
    }
    return false;
  }, []);

  const logout = React.useCallback(() => {
    try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
    setAuthed(false);
  }, []);

  return <Ctx.Provider value={{ authed, ready, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => React.useContext(Ctx);
