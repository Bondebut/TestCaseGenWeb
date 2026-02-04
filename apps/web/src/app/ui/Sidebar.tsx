import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authStore } from '../../store/auth.store';
import { hasPerm } from '../../lib/perm';
import axios from 'axios';

type NavItem = { to: string; label: string; required?: string[] };

const NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/admin/users', label: 'Users', required: ['USER_READ'] },
  { to: '/admin/roles', label: 'Roles', required: ['ROLE_MANAGE'] },
  { to: '/admin/permissions', label: 'Permissions', required: ['PERMISSION_MANAGE'] },
];

export function Sidebar() {
  const loc = useLocation();
  const nav = useNavigate();
  const { user, clear } = authStore();

  const items = NAV.filter((i) => hasPerm(user?.permissions, i.required));

  const logout = async () => {
    try {
      await axios.post('http://localhost:3000/auth/logout', { deviceInfo: navigator.userAgent }, { withCredentials: true });
    } catch {
      // ignore
    } finally {
      clear();
      nav('/login', { replace: true });
    }
  };

  return (
    <aside className="w-64 min-h-screen border-r bg-white p-4">
      <div className="mb-6">
        <div className="text-lg font-semibold">WebGen Admin</div>
        <div className="text-xs text-gray-500">{user?.email ?? '-'}</div>
      </div>

      <nav className="space-y-1">
        {items.map((i) => {
          const active = loc.pathname === i.to;
          return (
            <Link
              key={i.to}
              to={i.to}
              className={
                'block rounded px-3 py-2 text-sm ' +
                (active ? 'bg-gray-100 font-medium' : 'hover:bg-gray-50')
              }
            >
              {i.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8">
        <button
          onClick={logout}
          className="w-full rounded border px-3 py-2 text-sm hover:bg-gray-50"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
