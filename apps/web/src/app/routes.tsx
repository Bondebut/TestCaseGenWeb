import { Navigate } from 'react-router-dom';
import { AppLayout } from './ui/AppLayout';
import { AuthGuard } from './guards/AuthGuard';
import { PermissionGuard } from './guards/PermissionGuard';

import { LoginPage } from '../features/auth/LoginPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { UsersPage } from '../features/admin/UsersPage';
import { RolesPage } from '../features/admin/RolesPage';
import { PermissionsPage } from '../features/admin/PermissionsPage';
import { ForbiddenPage } from '../features/system/ForbiddenPage';

export const routes = [
  { path: '/login', element: <LoginPage /> },

  {
    path: '/',
    element: (
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },

      {
        path: 'admin/users',
        element: (
          <PermissionGuard required={['USER_READ']}>
            <UsersPage />
          </PermissionGuard>
        ),
      },
      {
        path: 'admin/roles',
        element: (
          <PermissionGuard required={['ROLE_MANAGE']}>
            <RolesPage />
          </PermissionGuard>
        ),
      },
      {
        path: 'admin/permissions',
        element: (
          <PermissionGuard required={['PERMISSION_MANAGE']}>
            <PermissionsPage />
          </PermissionGuard>
        ),
      },

      { path: '403', element: <ForbiddenPage /> },
    ],
  },

  { path: '*', element: <Navigate to="/" replace /> },
];
