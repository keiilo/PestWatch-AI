import { isAxiosError } from 'axios';
import React, { createContext, useContext, useEffect, useState } from 'react';

import { api, setAuthToken } from '@/api';
import { clearToken, getToken, saveToken } from '@/storage';

export type User = {
  id: number;
  name: string;
  email: string;
  barangay?: string | null;
  phone?: string | null;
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
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function errorMessage(e: unknown): string {
  if (isAxiosError(e)) {
    if (!e.response) {
      return 'Hindi makakonekta sa server. Parehong Wi-Fi ba ang phone at laptop, at tumatakbo ba ang backend?';
    }
    const data = e.response.data;
    const firstGroup = data?.errors ? Object.values(data.errors)[0] : null;
    if (Array.isArray(firstGroup) && firstGroup.length > 0) {
      return String(firstGroup[0]);
    }
    if (data?.message) {
      return String(data.message);
    }
  }
  return 'May nangyaring mali. Subukan ulit.';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Pagbukas ng app: ibalik ang naka-save na token kung valid pa.
  useEffect(() => {
    (async () => {
      try {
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

  async function applySession(newToken: string, newUser: User) {
    await saveToken(newToken);
    setAuthToken(newToken);
    setUser(newUser);
    setToken(newToken);
  }

  async function login(email: string, password: string) {
    const res = await api.post('/login', { email, password });
    await applySession(res.data.data.token, res.data.data.user);
  }

  async function register(data: RegisterData) {
    const res = await api.post('/register', data);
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
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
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