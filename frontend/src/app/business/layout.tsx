'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BusinessSidebar from '@/components/layout/BusinessSidebar';
import TourOverlay from '@/components/layout/TourOverlay';
import BusinessHeader from '@/components/layout/BusinessHeader';
import SubscriptionPaywallModal from '@/components/layout/SubscriptionPaywallModal';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const stored = sessionStorage.getItem("solarx_user") || localStorage.getItem("solarx_user");
        if (stored) {
          const user = JSON.parse(stored);
          const role = (user.role || "").toLowerCase();
          const email = (user.email || "").toLowerCase();
          
          if (role === "admin" || role === "super admin" || role === "business" || email === "solar@admin.com" || email === "admin@solarx.in") {
            setIsAuthorized(true);
            return;
          }
        }
      } catch {
        // ignore
      }
      setIsAuthorized(false);
    });
  }, []);

  // While checking
  if (isAuthorized === null) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm font-medium">Verifying Administrator Access...</p>
        </div>
      </div>
    );
  }

  // If non-admin user attempts access
  if (isAuthorized === false) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-white">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center mx-auto mb-5">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white mb-2">Access Restricted</h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            The <strong>Business &amp; EPC Portal</strong> is reserved for administrators and EPC management personnel. Your current account does not have sufficient administrative privileges.
          </p>
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => router.push('/portal')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl h-11 w-full gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Return to Customer Portal
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push('/login')}
              className="border-slate-800 text-slate-300 hover:bg-slate-800 rounded-2xl h-11 w-full"
            >
              Sign In as Administrator
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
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
  );
}
