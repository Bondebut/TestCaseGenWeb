import React from 'react';
import { authStore } from '../../store/auth.store';

export function DashboardPage() {
  const user = authStore((s) => s.user);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="rounded-xl bg-white shadow p-4">
        <div className="text-sm text-gray-600">Logged in as</div>
        <div className="font-medium">{user?.email ?? '-'}</div>
        <div className="mt-3 text-sm text-gray-600">Permissions</div>
        <div className="mt-1 flex flex-wrap gap-2">
          {(user?.permissions ?? []).map((p) => (
            <span key={p} className="rounded bg-gray-100 px-2 py-1 text-xs">{p}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
