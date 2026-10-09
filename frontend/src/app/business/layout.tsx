'use client';

import BusinessSidebar from '@/components/layout/BusinessSidebar';
import TourOverlay from '@/components/layout/TourOverlay';

export default function BusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Exact Sidebar from Screenshot */}
      <BusinessSidebar />
      
      {/* Main Business / Admin Content */}
      <main className="flex-1 overflow-y-auto bg-slate-50">
        {children}
      </main>

      {/* Global Interactive Tour Overlay */}
      <TourOverlay />
    </div>
  );
}
