'use client';

import PortalSidebar from '@/components/layout/PortalSidebar';
import PortalHeader from '@/components/layout/PortalHeader';
import SubscriptionPaywallModal from '@/components/layout/SubscriptionPaywallModal';
import RequireSession from '@/components/auth/RequireSession';

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireSession allowedRoles={['Customer', 'Citizen', 'Business']}>
      <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans overflow-hidden">
        <PortalSidebar />

        <main className="flex-1 flex flex-col h-screen min-w-0 bg-slate-50 overflow-x-hidden">
          <PortalHeader />
          <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </div>
        </main>

        <SubscriptionPaywallModal />
      </div>
    </RequireSession>
  );
}
