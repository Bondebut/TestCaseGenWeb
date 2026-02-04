import axios from 'axios';
import { authStore } from '../store/auth.store';

export const api = axios.create({
  baseURL: 'http://localhost:3000',
  withCredentials: true, // allow httpOnly cookie
});

// 401 -> refresh -> retry once
let refreshing: Promise<void> | null = null;

api.interceptors.request.use((config) => {
  const { accessToken } = authStore.getState();
  if (accessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (!original || original.__isRetry) throw err;

    if (err.response?.status === 401) {
      original.__isRetry = true;

      if (!refreshing) {
        refreshing = (async () => {
          const { setSession, clear } = authStore.getState();
          try {
            const res = await axios.post(
              'http://localhost:3000/auth/refresh',
              { deviceInfo: navigator.userAgent },
              { withCredentials: true },
            );
            setSession(res.data.accessToken, res.data.user);
          } catch {
            clear();
          } finally {
            refreshing = null;
          }
        })();
      }

      await refreshing;

      const { accessToken } = authStore.getState();
      if (!accessToken) throw err;

      original.headers = original.headers ?? {};
      original.headers.Authorization = `Bearer ${accessToken}`;
      return api.request(original);
    }

    throw err;
  },
);
