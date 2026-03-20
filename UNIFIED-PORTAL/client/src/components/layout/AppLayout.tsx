import React from 'react';
import { Outlet } from 'react-router-dom';
import AppSidebar from './AppSidebar';
import AppHeader from './AppHeader';

function UnifiedAppLayout() {
  return (
    <div className="min-h-screen bg-background">
      <AppSidebar />
      <div className="pl-64 transition-all duration-300">
        <AppHeader />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default UnifiedAppLayout;

/**
 * Named export — passthrough wrapper for Hospital Management pages
 * that import { AppLayout } and wrap their own content.
 * In the unified portal, the actual layout is already applied via routing.
 */
export function AppLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
