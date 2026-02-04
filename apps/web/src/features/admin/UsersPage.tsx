import React, { useEffect, useState } from 'react';
import { api } from '../../lib/http';

type UserRow = { id: string; email: string; status: string; roles: string[]; createdAt: string };

export function UsersPage() {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    setErr(null);
    try {
      const res = await api.get('/admin/users');
      setRows(res.data);
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? 'Failed to load users');
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Users</h1>
        <button onClick={load} className="rounded border px-3 py-2 text-sm hover:bg-gray-50">Refresh</button>
      </div>

      {err && <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{err}</div>}

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Email</th>
              <th className="p-3">Status</th>
              <th className="p-3">Roles</th>
              <th className="p-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.status}</td>
                <td className="p-3">{u.roles.join(', ')}</td>
                <td className="p-3">{new Date(u.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
