'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api';

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'CUSTOMER' | 'DIAGNOSTICIAN' | 'ADMIN' | 'STOCK_MANAGER' | 'COMMERCIAL' | 'SUPER_ADMIN';
  customerProfile?: { id: string } | null;
  diagnostician?: { id: string; status: string } | null;
};

type AuthCtx = {
  user: User | null;
  loading: boolean;
  login: (phone: string, password: string) => Promise<User>;
  register: (payload: Record<string, string>) => Promise<User>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

function readCachedUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('bm_user');
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const persist = (next: User | null) => {
    if (typeof window !== 'undefined') {
      if (next) localStorage.setItem('bm_user', JSON.stringify(next));
      else localStorage.removeItem('bm_user');
    }
    setUser(next);
  };

  const refreshMe = async (background = false) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('bm_access') : null;
    if (!token) {
      persist(null);
      setLoading(false);
      return;
    }
    if (!background) setLoading(true);
    try {
      const me = await api<User>('/auth/me');
      persist(me);
    } catch {
      persist(null);
      localStorage.removeItem('bm_access');
      localStorage.removeItem('bm_refresh');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const cached = readCachedUser();
    const token = localStorage.getItem('bm_access');
    if (cached && token) {
      setUser(cached);
      setLoading(false);
      void refreshMe(true);
      return;
    }
    void refreshMe();
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      loading,
      async login(phone, password) {
        const res = await api<{ user: User; accessToken: string; refreshToken: string }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ phone, password }),
          auth: false,
        });
        localStorage.setItem('bm_access', res.accessToken);
        localStorage.setItem('bm_refresh', res.refreshToken);
        persist(res.user);
        return res.user;
      },
      async register(payload) {
        const res = await api<{ user: User; accessToken: string; refreshToken: string }>('/auth/register', {
          method: 'POST',
          body: JSON.stringify(payload),
          auth: false,
        });
        localStorage.setItem('bm_access', res.accessToken);
        localStorage.setItem('bm_refresh', res.refreshToken);
        persist(res.user);
        return res.user;
      },
      async logout() {
        const refresh = localStorage.getItem('bm_refresh');
        try {
          await api('/auth/logout', {
            method: 'POST',
            body: JSON.stringify({ refreshToken: refresh }),
            auth: false,
          });
        } finally {
          localStorage.removeItem('bm_access');
          localStorage.removeItem('bm_refresh');
          persist(null);
        }
      },
      refreshMe,
    }),
    [user, loading],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('AuthProvider manquant');
  return ctx;
}
