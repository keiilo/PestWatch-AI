import { isAxiosError } from 'axios';
import React, { createContext, useContext, useEffect, useState } from 'react';

import { api, setAuthToken, setUnauthorizedHandler } from '@/api';
import { translate } from '@/i18n/LanguageContext';
import { getGoogleIdToken, signOutGoogle } from '@/googleAuth';
import { unregisterPush } from '@/pushNotifications';
import { loadServerHost } from '@/server';
import { clearRememberedEmail, clearToken, getToken, saveRememberedEmail } from '@/storage';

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
  // Continue with Google (Android APK). false kapag kinansela ang pagpili ng account.
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  // true pagkatapos mag-register: ipapakita muna ang onboarding bago ang Home
  onboarding: boolean;
  finishOnboarding: () => void;
  // true pagkatapos mag-register: ipapakita ang mini tutorial (app tour) sa Home
  tourPending: boolean;
  finishTour: () => void;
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
  const [tourPending, setTourPending] = useState(false);

  // Pagbukas ng app: LAGING naka-logout (Get Started ang unang screen), para hindi
  // magamit ng susunod na hahawak ng phone ang account ng huling gumamit.
  // Kung may naiwang token mula sa lumang bersyon ng app, ila-logout din ito sa server.
  useEffect(() => {
    (async () => {
      try {
        // Unahin ang naka-save na address ng server bago ang unang request
        await loadServerHost();
        const leftover = await getToken();
        if (leftover) {
          await clearToken();
          await api
            .post('/logout', null, { headers: { Authorization: `Bearer ${leftover}` }, timeout: 5000 })
            .catch(() => undefined);
        }
      } catch {
        // Walang kailangang gawin: naka-logout pa rin ang user
      } finally {
        setAuthToken(null);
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

  // Ang token ay nasa memory lang (habang bukas ang app); hindi ito sine-save sa phone,
  // kaya naka-logout na ang user sa susunod na pagbukas ng app.
  async function applySession(newToken: string, newUser: User) {
    await clearToken();
    setAuthToken(newToken);
    setUser(newUser);
    setToken(newToken);
  }

  // remember = true: tandaan lang ang EMAIL para mapunan ito sa Login sa susunod (hindi ang password)
  async function login(email: string, password: string, remember = true) {
    const res = await api.post('/login', { email, password });
    if (remember) {
      await saveRememberedEmail(email);
    } else {
      await clearRememberedEmail();
    }
    await applySession(res.data.data.token, res.data.data.user);
  }

  async function register(data: RegisterData) {
    const res = await api.post('/register', data);
    // Itakda bago ang session para diretso sa onboarding at hindi muna sa Home
    setOnboarding(true);
    setTourPending(true);
    await applySession(res.data.data.token, res.data.data.user);
  }

  async function loginWithGoogle(): Promise<boolean> {
    const idToken = await getGoogleIdToken();
    if (!idToken) {
      return false;
    }
    const res = await api.post('/auth/google', { id_token: idToken });
    // Bagong account mula sa Google: onboarding at app tour, gaya ng Register
    if (res.data.data.is_new) {
      setOnboarding(true);
      setTourPending(true);
    }
    await applySession(res.data.data.token, res.data.data.user);
    return true;
  }

  async function logout() {
    // Bago ang logout (kailangan pa ang token): huwag nang padalhan ng push ang phone na ito
    await unregisterPush();
    await signOutGoogle();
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
    setTourPending(false);
  }

  function finishOnboarding() {
    setOnboarding(false);
  }

  function finishTour() {
    setTourPending(false);
  }

  function updateUser(next: User) {
    setUser(next);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        loginWithGoogle,
        logout,
        updateUser,
        onboarding,
        finishOnboarding,
        tourPending,
        finishTour,
      }}
    >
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