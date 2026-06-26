'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { getToken, setToken, clearToken } from '@/lib/auth';

interface User {
  id: string;
  email: string;
  name?: string | null;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  updateUser: (partial: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const hydrateUser = useCallback(async (t: string) => {
    try {
      const me = await api.get<User>('/auth/me', t);
      setUser(me);
      setTokenState(t);
    } catch {
      clearToken();
      setUser(null);
      setTokenState(null);
    }
  }, []);

  useEffect(() => {
    const stored = getToken();
    if (stored) {
      hydrateUser(stored).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [hydrateUser]);

  const login = async (email: string, password: string) => {
    const res = await api.post<{ accessToken: string; userId: string; email: string }>(
      '/auth/login',
      { email, password },
    );
    setToken(res.accessToken);
    await hydrateUser(res.accessToken);
  };

  const signup = async (email: string, password: string, name?: string) => {
    const res = await api.post<{ accessToken: string; userId: string; email: string }>(
      '/auth/signup',
      { email, password, name },
    );
    setToken(res.accessToken);
    await hydrateUser(res.accessToken);
  };

  const logout = () => {
    clearToken();
    setUser(null);
    setTokenState(null);
  };

  const updateUser = (partial: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : prev));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
