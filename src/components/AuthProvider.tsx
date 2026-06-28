'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { User } from '@/types/product';
import { clearSession, getSessionUser, saveSession } from '@/lib/session';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  setSession: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    const storedUser = getSessionUser();
    setUser(storedUser);

    if (!storedUser) return;

    api.me()
      .then((response) => setUser(response.data))
      .catch(() => {
        clearSession();
        setUser(null);
        router.push('/login');
      });
  }, [router]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAdmin: user?.role === 'ADMIN',
    setSession(token, nextUser) {
      saveSession(token, nextUser);
      setUser(nextUser);
    },
    logout() {
      clearSession();
      setUser(null);
      router.push('/login');
      router.refresh();
    },
  }), [router, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
