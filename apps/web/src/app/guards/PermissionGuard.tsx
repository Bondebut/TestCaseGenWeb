import React from 'react';
import { Navigate } from 'react-router-dom';
import { authStore } from '../../store/auth.store';
import { hasPerm } from '../../lib/perm';

export function PermissionGuard({
  required,
  children,
}: {
  required: string[];
  children: React.ReactNode;
}) {
  const user = authStore((s) => s.user);

  if (!hasPerm(user?.permissions, required)) {
    return <Navigate to="/403" replace />;
  }
  return <>{children}</>;
}
