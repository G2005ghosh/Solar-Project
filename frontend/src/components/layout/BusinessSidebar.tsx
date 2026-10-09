'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  Table, 
  Folder, 
  HardHat, 
  Wrench, 
  Presentation, 
  IndianRupee, 
  Scan, 
  Layers, 
  Radio, 
  TrendingUp, 
  MessageSquare, 
  CheckCircle2, 
  LogOut,
  Sun
} from 'lucide-react';

export const businessNavSections = [
  {
    title: null,
    items: [
      { name: 'Dashboard', href: '/business/dashboard', icon: Home, tourId: 'tour-dashboard' },
      { name: 'Leads & customers', href: '/business/leads-customers', icon: Table, tourId: 'tour-leads' },
      { name: 'Projects', href: '/business/projects', icon: Folder, tourId: 'tour-projects' },
      { name: 'Field team', href: '/business/field-team', icon: HardHat, tourId: 'tour-field' },
      { name: 'Service requests', href: '/business/service-requests', icon: Wrench, tourId: 'tour-service' },
    ]
  },
  {
    title: 'COMMERCIAL & DESIGN',
    items: [
      { name: 'Quotations', href: '/business/quotations', icon: Presentation, tourId: 'tour-quotes' },
      { name: 'Finance & accounts', href: '/business/finance-accounts', icon: IndianRupee, tourId: 'tour-finance' },
      { name: 'Site Designer', href: '/business/site-designer', icon: Scan, tourId: 'tour-design' },
      { name: 'All tools', href: '/business/all-tools', icon: Layers, tourId: 'tour-tools' },
    ]
  },
  {
    title: 'WORKSPACE',
    items: [
      { name: 'Solar AI', href: '/business/solar-ai', icon: Radio, tourId: 'tour-ai' },
      { name: 'Insights', href: '/business/insights', icon: TrendingUp, tourId: 'tour-insights' },
      { name: 'Team & settings', href: '/business/team-settings', icon: Layers, tourId: 'tour-settings' },
    ]
  }
];

export default function BusinessSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-slate-200/90 flex flex-col justify-between h-screen sticky top-0 select-none font-sans z-30 shadow-[1px_0_10px_rgba(0,0,0,0.02)]">
      <div className="flex flex-col flex-1 min-h-0">
        {/* Brand Header */}
        <div className="p-5 pb-3 flex items-center justify-between border-b border-slate-100">
          <Link href="/business/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <Sun className="w-5 h-5 animate-[spin_12s_linear_infinite]" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 tracking-tight leading-none">SolarX</h1>
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">ENTERPRISE OS</span>
            </div>
          </Link>
        </div>

        {/* Scrollable Navigation */}
        <div className="p-3 space-y-3.5 overflow-y-auto flex-1">
          {businessNavSections.map((section, idx) => (
            <div key={idx} className="space-y-0.5">
              {section.title && (
                <div className="px-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider pt-2 pb-1">
                  {section.title}
                </div>
              )}
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/business/dashboard' && pathname?.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    data-tour={item.tourId}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-[#1864ff] text-white shadow-md shadow-blue-500/20 translate-x-0.5'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'text-white scale-110' : 'text-slate-500'}`} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Support & Tour */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50 space-y-0.5 text-sm font-medium">
        <Link 
          href="/business/help-support" 
          className={`flex items-center gap-3 px-3.5 py-2 rounded-xl transition-colors ${
            pathname?.startsWith('/business/help-support') ? 'bg-blue-600 text-white font-semibold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Help & support</span>
        </Link>
        <Link 
          href="/business/tour" 
          className={`flex items-center gap-3 px-3.5 py-2 rounded-xl transition-colors ${
            pathname?.startsWith('/business/tour') ? 'bg-blue-600 text-white font-semibold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Take a tour</span>
        </Link>
        <Link 
          href="/login" 
          className="flex items-center gap-3 px-3.5 py-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </Link>
      </div>
    </aside>
  );
}
