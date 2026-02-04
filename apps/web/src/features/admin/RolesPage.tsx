import React, { useEffect, useState } from 'react';
import { api } from '../../lib/http';

type Role = { id: string; name: string; permissions: { code: string; description?: string }[] };

export function RolesPage() {
  const [rows, setRows] = useState<Role[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    setErr(null);
    try {
      const res = await api.get('/admin/roles');
      setRows(res.data);
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? 'Failed to load roles');
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Roles</h1>
        <button onClick={load} className="rounded border px-3 py-2 text-sm hover:bg-gray-50">Refresh</button>
      </div>

      {err && <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{err}</div>}

      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="rounded-xl bg-white shadow p-4">
            <div className="font-medium">{r.name}</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {r.permissions.map((p) => (
                <span key={p.code} className="rounded bg-gray-100 px-2 py-1 text-xs">{p.code}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
