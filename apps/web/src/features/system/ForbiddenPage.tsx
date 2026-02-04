import React from 'react';
import { Link } from 'react-router-dom';

export function ForbiddenPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">403 Forbidden</h1>
      <div className="text-sm text-gray-600">You don't have permission to view this page.</div>
      <Link className="inline-block rounded border px-3 py-2 text-sm hover:bg-gray-50" to="/dashboard">
        Back to Dashboard
      </Link>
    </div>
  );
}
