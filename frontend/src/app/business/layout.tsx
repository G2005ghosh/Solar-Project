'use client';

import React from 'react';
import BusinessSidebar from '@/components/layout/BusinessSidebar';
import TourOverlay from '@/components/layout/TourOverlay';
import BusinessHeader from '@/components/layout/BusinessHeader';
import SubscriptionPaywallModal from '@/components/layout/SubscriptionPaywallModal';
import RequireSession from '@/components/auth/RequireSession';

export default function BusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireSession allowedRoles={['Admin', 'Business']}>
      <div className="min-h-screen bg-slate-50 flex font-sans overflow-hidden">
        <BusinessSidebar />

        <main className="flex-1 flex flex-col h-screen min-w-0 bg-slate-50 overflow-x-hidden">
          <BusinessHeader />
          <div className="flex-1 overflow-y-auto overflow-x-hidden relative p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>

        <TourOverlay />
        <SubscriptionPaywallModal />
      </div>
    </RequireSession>
  );
}
