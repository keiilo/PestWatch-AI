import { create } from 'axios';

import { API_URL } from './config';

export const api = create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { Accept: 'application/json' },
});

// Kapag expired o hindi na valid ang token (401), tatawagin ito para bumalik sa Login.
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = String(error?.config?.url ?? '');
    // Hindi kasama ang login/logout: may sariling mensahe ang maling password
    const isAuthCall = /\/(login|logout|register|forgot-password|reset-password)$/.test(url);
    if (error?.response?.status === 401 && !isAuthCall && api.defaults.headers.common.Authorization) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

// Tatawagin pagkatapos mag-login para awtomatikong may token ang bawat request.
export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}