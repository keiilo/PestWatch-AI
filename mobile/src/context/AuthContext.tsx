import { isAxiosError } from 'axios';
import React, { createContext, useContext, useEffect, useState } from 'react';

import { api, setAuthToken, setUnauthorizedHandler } from '@/api';
import { translate } from '@/i18n/LanguageContext';
import { loadServerHost } from '@/server';
import { clearToken, getToken, saveToken } from '@/storage';

export type User = {
  id: number;
  name: string;
  email: string;
  barangay?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
};

export type RegisterData = {
  name: string;
  email: string;
  barangay: string;
  password: string;
  password_confirmation: string;
};

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  // true pagkatapos mag-register: ipapakita muna ang onboarding bago ang Home
  onboarding: boolean;
  finishOnboarding: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function errorMessage(e: unknown): string {
  if (isAxiosError(e)) {
    if (!e.response) {
      return translate('error.network');
    }
    const data = e.response.data;
    // Standard error format ng API: { errors: [{ status, message, source }] }
    const first = Array.isArray(data?.errors) ? data.errors[0] : null;
    if (first?.message) {
      return String(first.message);
    }
    if (data?.message) {
      return String(data.message);
    }
  }
  return translate('error.generic');
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboarding, setOnboarding] = useState(false);

  // Pagbukas ng app: ibalik ang naka-save na token kung valid pa.
  useEffect(() => {
    (async () => {
      try {
        // Unahin ang naka-save na address ng server bago ang unang request
        await loadServerHost();
        const saved = await getToken();
        if (saved) {
          setAuthToken(saved);
          const res = await api.get('/me');
          setToken(saved);
          setUser(res.data.data);
        }
      } catch (e) {
        setAuthToken(null);
        if (isAxiosError(e) && e.response?.status === 401) {
          await clearToken();
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Expired ang token habang gamit ang app: burahin ang session para bumalik sa Login
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAuthToken(null);
      clearToken().catch(() => undefined);
      setUser(null);
      setToken(null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  // remember = false: gagana ang login habang bukas ang app, pero hindi ito ise-save sa phone.
  async function applySession(newToken: string, newUser: User, remember = true) {
    if (remember) {
      await saveToken(newToken);
    } else {
      await clearToken();
    }
    setAuthToken(newToken);
    setUser(newUser);
    setToken(newToken);
  }

  async function login(email: string, password: string, remember = true) {
    const res = await api.post('/login', { email, password });
    await applySession(res.data.data.token, res.data.data.user, remember);
  }

  async function register(data: RegisterData) {
    const res = await api.post('/register', data);
    // Itakda bago ang session para diretso sa onboarding at hindi muna sa Home
    setOnboarding(true);
    await applySession(res.data.data.token, res.data.data.user);
  }

  async function logout() {
    try {
      await api.post('/logout');
    } catch {
      // Kahit mag-error ang server, aalisin pa rin natin ang token sa phone.
    }
    await clearToken();
    setAuthToken(null);
    setUser(null);
    setToken(null);
    setOnboarding(false);
  }

  function finishOnboarding() {
    setOnboarding(false);
  }

  function updateUser(next: User) {
    setUser(next);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser, onboarding, finishOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth ay dapat nasa loob ng AuthProvider');
  }
  return ctx;
}