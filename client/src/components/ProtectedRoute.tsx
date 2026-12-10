import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** If provided, user must have one of these roles to access */
  allowedRoles?: Array<'admin' | 'staff' | 'customer'>;
  /** Redirect path when unauthorized (default: '/login') */
  redirectTo?: string;
}

/**
 * Wraps a route element and enforces authentication (and optionally role-based access).
 *
 * Usage:
 *   <Route path="/profile" element={<ProtectedRoute><ProfileDashboard /></ProtectedRoute>} />
 *   <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>} />
 */
export default function ProtectedRoute({
  children,
  allowedRoles,
  redirectTo = '/login',
}: ProtectedRouteProps) {
  const { user } = useAuthStore();
  const { t } = useLanguageStore();
  const location = useLocation();

  // Not authenticated → redirect to login, preserving intended URL
  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Role restriction check
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Authenticated but wrong role → show access denied page
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center p-4">
        <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M4.93 4.93l14.14 14.14M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900 mb-2">{t('guard.deniedTitle')}</h1>
        <p className="text-gray-500 max-w-md mb-8 text-sm">
          {t('guard.deniedDesc')}{' '}
          <strong>{allowedRoles.join(', ')}</strong>.
        </p>
        <div className="flex gap-4">
          <a href="/" className="btn-electric py-2 px-6 text-sm">
            {t('auth.backHome')}
          </a>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
