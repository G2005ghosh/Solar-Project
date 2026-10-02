'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  SunMedium, 
  Receipt, 
  FileText, 
  FolderKanban, 
  PenTool, 
  FileSpreadsheet, 
  Wrench, 
  Bell, 
  User, 
  LogOut, 
  Sun 
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export const customerNavItems = [
  { name: 'Dashboard', href: '/portal', icon: LayoutDashboard },
  { name: 'My System', href: '/portal/monitoring', icon: SunMedium },
  { name: 'Billing & Savings', href: '/portal/payments', icon: Receipt },
  { name: 'Documents', href: '/portal/documents', icon: FileText },
  { name: 'My Projects', href: '/portal/projects', icon: FolderKanban },
  { name: 'Site Designer', href: '/portal/site-designer', icon: PenTool },
  { name: 'Quotations', href: '/portal/quotations', icon: FileSpreadsheet },
  { name: 'Service Requests', href: '/portal/service-requests', icon: Wrench },
  { name: 'Notifications', href: '/portal/notifications', icon: Bell },
  { name: 'Profile', href: '/portal/profile', icon: User },
];

export default function PortalSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-slate-200/90 flex flex-col justify-between sticky top-0 h-screen select-none font-sans z-30 shadow-[1px_0_10px_rgba(0,0,0,0.02)]">
      <div className="flex flex-col flex-1 min-h-0">
        {/* Brand Header */}
        <div className="p-6 pb-5 flex items-center justify-between">
          <Link href="/portal" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <Sun className="w-5 h-5 animate-[spin_12s_linear_infinite]" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">SolarX</h1>
              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block mt-1">CUSTOMER PORTAL</span>
            </div>
          </Link>
        </div>

        {/* Navigation Menu */}
        <nav className="px-3 py-2 space-y-1 overflow-y-auto flex-1">
          {customerNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/portal' && pathname?.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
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
        </nav>
      </div>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/60">
        <Link href="/login">
          <Button variant="ghost" className="w-full justify-start text-slate-600 hover:text-rose-600 hover:bg-rose-50/80 rounded-xl font-semibold text-xs tracking-wide">
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </Button>
        </Link>
      </div>
    </aside>
  );
}
