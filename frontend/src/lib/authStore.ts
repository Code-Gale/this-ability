"use client";
import { create } from 'zustand';
import { api } from './api';

interface AuthState {
  accessToken: string | null;
  user: { id: string; name: string; email: string; role: string } | null;
  loggingIn: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  hydrate: () => Promise<void>;
  _refreshTimer?: any;
}

export const useAuth = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  loggingIn: false,
  error: null,
  async login(email, password) {
    set({ loggingIn: true, error: null });
    try {
      const resp = await api.login(email, password);
      localStorage.setItem('accessToken', resp.accessToken);
      set({ accessToken: resp.accessToken, user: resp.user, loggingIn: false });
      scheduleRefresh(resp.accessToken, set, get);
    } catch (e: any) {
      set({ error: e.message || 'Login failed', loggingIn: false });
    }
  },
  async logout() {
    try { await api.logout(); } catch {}
    localStorage.removeItem('accessToken');
    const t = get()._refreshTimer; if (t) clearTimeout(t);
    set({ accessToken: null, user: null, _refreshTimer: undefined });
  },
  async refresh() {
    try {
      const resp = await api.refresh();
      localStorage.setItem('accessToken', resp.accessToken);
      set({ accessToken: resp.accessToken });
      scheduleRefresh(resp.accessToken, set, get);
    } catch (e) {
      // silent
    }
  },
  async hydrate() {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    try {
      const { user } = await api.me(token);
      set({ accessToken: token, user });
      scheduleRefresh(token, set, get);
    } catch {
      localStorage.removeItem('accessToken');
    }
  },
}));

function scheduleRefresh(token: string, set: any, get: any) {
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    const expMs = payload.exp * 1000;
    const now = Date.now();
    const refreshAt = Math.max(expMs - 2 * 60 * 1000, now + 10_000); // 2 minutes before expiry, minimum 10s
    const delay = refreshAt - now;
    const prev = get()._refreshTimer; if (prev) clearTimeout(prev);
    const timer = setTimeout(async () => {
      await get().refresh();
    }, delay);
    set({ _refreshTimer: timer });
  } catch {
    // ignore malformed token
  }
}
