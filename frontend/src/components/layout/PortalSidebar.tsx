'use client';

import { useState, useSyncExternalStore, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  MessageSquare, 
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
  Sun,
  Radio
} from 'lucide-react';

export const customerNavItems = [
  { name: 'Dashboard', href: '/portal', icon: LayoutDashboard },
  { name: 'Solar AI', href: '/portal/solar-ai', icon: Radio },
  { name: 'My System', href: '/portal/monitoring', icon: SunMedium },
  { name: 'Billing & Savings', href: '/portal/payments', icon: Receipt },
  { name: 'Documents', href: '/portal/documents', icon: FileText },
  { name: 'My Projects', href: '/portal/projects', icon: FolderKanban },
  { name: 'Site Designer', href: '/portal/site-designer', icon: PenTool },
  { name: 'Quotations', href: '/portal/quotations', icon: FileSpreadsheet },
  { name: 'Service Requests', href: '/portal/service-requests', icon: Wrench },
  { name: 'Notifications', href: '/portal/notifications', icon: Bell },
  { name: 'Help & support', href: '/portal/help-support', icon: MessageSquare },
  { name: 'Profile', href: '/portal/profile', icon: User },
];

export default function PortalSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);

  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const storedUserJson = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return (
          sessionStorage.getItem('apnasolar_user') ||
          sessionStorage.getItem('apnasolar_registered_user') ||
          sessionStorage.getItem('apnasolar_customer_profile')
        );
      } catch {
        return null;
      }
    },
    () => null
  );

  const activeUser = useMemo(() => {
    if (!storedUserJson) return null;
    try {
      return JSON.parse(storedUserJson) as { name?: string; email?: string; role?: string };
    } catch {
      return null;
    }
  }, [storedUserJson]);

  const displayName = (isMounted && activeUser?.name) || 'Customer';
  const displayEmail = (isMounted && activeUser?.email) || 'customer@apnasolar.in';

  const initials = useMemo(() => {
    if (!displayName) return 'C';
    const parts = displayName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return displayName.slice(0, 2).toUpperCase();
  }, [displayName]);

  const handleSignOut = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('apnasolar_token');
      sessionStorage.removeItem('apnasolar_user');
      sessionStorage.removeItem('apnasolar_token');
      sessionStorage.removeItem('apnasolar_user');
    }
    router.push('/login');
  };

  return (
    <aside 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`bg-white border-r border-slate-200/90 flex flex-col justify-between sticky top-0 h-screen select-none font-sans z-30 shadow-[1px_0_12px_rgba(0,0,0,0.03)] transition-all duration-300 ease-in-out ${
        isHovered ? 'w-64' : 'w-20'
      }`}
    >
      <div className="flex flex-col flex-1 min-h-0">
        {/* Brand Header */}
        <div className={`p-5 pb-5 flex items-center ${isHovered ? 'justify-between px-6' : 'justify-center px-2'}`}>
          <Link href="/portal" className="flex items-center gap-3 group overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform shrink-0">
              <Sun className="w-5 h-5 animate-[spin_12s_linear_infinite]" />
            </div>
            {isHovered && (
              <div className="whitespace-nowrap transition-opacity duration-200">
                <h1 className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">ApnaSolar</h1>
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block mt-1">CUSTOMER PORTAL</span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Menu */}
        <nav className="px-2.5 py-2 space-y-1 overflow-y-auto overflow-x-hidden flex-1">
          {customerNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/portal' && pathname?.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                title={!isHovered ? item.name : undefined}
                className={`flex items-center rounded-2xl text-sm font-semibold transition-all duration-200 ${
                  isHovered ? 'gap-3.5 px-4 py-2.5' : 'justify-center p-3'
                } ${
                  isActive
                    ? 'bg-[#1864ff] text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'text-white scale-110' : 'text-slate-500'}`} />
                {isHovered && (
                  <span className="whitespace-nowrap truncate">{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / User Profile & Sign Out */}
      <div className={`border-t border-slate-100 bg-slate-50/60 transition-all ${isHovered ? 'p-3' : 'p-2 flex flex-col items-center'}`}>
        <div className={`flex items-center ${isHovered ? 'gap-3 p-2 mb-2 rounded-xl bg-white border border-slate-100 shadow-xs' : 'mb-2'}`}>
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
            {initials}
          </div>
          {isHovered && (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-slate-900 truncate leading-tight">{displayName}</div>
              <div className="text-[10px] text-slate-400 truncate">{displayEmail}</div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          title={!isHovered ? "Sign Out" : undefined}
          className={`w-full flex items-center rounded-xl text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50/80 transition-colors ${
            isHovered ? 'px-3 py-2 justify-start gap-2' : 'h-9 justify-center'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {isHovered && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
