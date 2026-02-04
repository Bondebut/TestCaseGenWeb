import React, { useEffect, useState } from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import axios from 'axios';
import { authStore } from '../../store/auth.store';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  const { accessToken, setSession, clear } = authStore();

  const [checking, setChecking] = useState(true);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let mounted = true;

    const run = async () => {
      // If we already have access token, we're good
      if (authStore.getState().accessToken) {
        if (mounted) {
          setOk(true);
          setChecking(false);
        }
        return;
      }

      // Try silent refresh via cookie
      try {
        const res = await axios.post(
          'http://localhost:3000/auth/refresh',
          { deviceInfo: navigator.userAgent },
          { withCredentials: true },
        );
        setSession(res.data.accessToken, res.data.user);
        if (mounted) setOk(true);
      } catch {
        clear();
        if (mounted) setOk(false);
      } finally {
        if (mounted) setChecking(false);
      }
    };

    run();
    return () => {
      mounted = false;
    };
  }, [setSession, clear]);

  if (checking) return <div className="p-6 text-sm text-gray-600">Loading...</div>;

  if (!ok) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;

  return <>{children}</>;
}
