import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { authStore } from '../../store/auth.store';

export function LoginPage() {
  const nav = useNavigate();
  const loc = useLocation();
  const setSession = authStore((s) => s.setSession);

  const [email, setEmail] = useState('admin@local');
  const [password, setPassword] = useState('Admin1234!');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const from = (loc.state as any)?.from ?? '/';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const res = await axios.post(
        'http://localhost:3000/auth/login',
        { email, password },
        { withCredentials: true },
      );
      setSession(res.data.accessToken, res.data.user);
      nav(from, { replace: true });
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-xl bg-white shadow p-6">
        <div className="text-xl font-semibold mb-1">Sign in</div>
        <div className="text-sm text-gray-500 mb-6">Refresh token is stored in httpOnly cookie.</div>

        {err && <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{err}</div>}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs text-gray-600">Email</label>
            <input
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600">Password</label>
            <input
              type="password"
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          <button
            disabled={loading}
            className="w-full rounded bg-black px-3 py-2 text-sm text-white hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
