'use client';

import React, { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import Loading from '@/components/ui/Loading';

interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * AuthProvider - Initializes authentication state on app load
 * Wrap your app with this provider in layout.tsx or _app.tsx
 */
export default function AuthProvider({ children }: AuthProviderProps) {
  const { initialize, isLoading } = useAuthStore();

  useEffect(() => {
    // Initialize auth state when app loads
    initialize();
  }, [initialize]);

  // Show loading screen while checking auth state
  if (isLoading) {
    return (
      <Loading 
        fullScreen 
        size="lg" 
        text="Loading your session..." 
      />
    );
  }

  return <>{children}</>;
}

/**
 * Usage in app/layout.tsx:
 * 
 * import AuthProvider from '@/providers/AuthProvider';
 * 
 * export default function RootLayout({ children }) {
 *   return (
 *     <html lang="en">
 *       <body>
 *         <AuthProvider>
 *           {children}
 *         </AuthProvider>
 *       </body>
 *     </html>
 *   );
 * }
 */