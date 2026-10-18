'use client';

import dynamic from 'next/dynamic';

const CustomerProfile = dynamic(
  () => import('@/components/portal/CustomerProfile'),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span>Loading Account & Profile...</span>
        </div>
      </div>
    )
  }
);

export default function ProfilePage() {
  return <CustomerProfile />;
}
