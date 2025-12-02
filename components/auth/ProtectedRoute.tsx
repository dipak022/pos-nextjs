'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import Loading from '@/components/ui/Loading';

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

/**
 * ProtectedRoute - Wrapper for pages that require authentication
 * Automatically redirects to login if user is not authenticated
 */
export default function ProtectedRoute({ 
  children, 
  redirectTo = '/login' 
}: ProtectedRouteProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    // Only check after initial loading is complete
    if (!isLoading && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, router, redirectTo]);

  // Show loading while checking auth
  if (isLoading) {
    return <Loading fullScreen size="lg" text="Checking authentication..." />;
  }

  // Show nothing if not authenticated (will redirect)
  if (!isAuthenticated) {
    return <Loading fullScreen size="lg" text="Redirecting to login..." />;
  }

  // User is authenticated, show the protected content
  return <>{children}</>;
}

/**
 * Usage in a protected page (e.g., app/dashboard/page.tsx):
 * 
 * import ProtectedRoute from '@/components/auth/ProtectedRoute';
 * 
 * export default function DashboardPage() {
 *   return (
 *     <ProtectedRoute>
 *       <div>
 *         <h1>Dashboard</h1>
 *         <p>This content is only visible to authenticated users</p>
 *       </div>
 *     </ProtectedRoute>
 *   );
 * }
 */