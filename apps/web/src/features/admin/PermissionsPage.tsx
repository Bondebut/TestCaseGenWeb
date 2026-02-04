import React, { useEffect, useState } from 'react';
import { api } from '../../lib/http';

type Perm = { id: string; code: string; description?: string; createdAt: string };

export function PermissionsPage() {
  const [rows, setRows] = useState<Perm[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    setErr(null);
    try {
      const res = await api.get('/admin/permissions');
      setRows(res.data);
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? 'Failed to load permissions');
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Permissions</h1>
        <button onClick={load} className="rounded border px-3 py-2 text-sm hover:bg-gray-50">Refresh</button>
      </div>

      {err && <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{err}</div>}

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Description</th>
              <th className="p-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3">{p.code}</td>
                <td className="p-3">{p.description ?? ''}</td>
                <td className="p-3">{new Date(p.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
