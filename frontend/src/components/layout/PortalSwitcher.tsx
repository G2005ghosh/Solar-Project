"use client";

import React, { useState, useSyncExternalStore, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, ShieldCheck, HardHat, ExternalLink, ChevronDown, Lock } from "lucide-react";

export interface PortalLink {
  id: "portal" | "business" | "installer";
  title: string;
  subtitle: string;
  href: string;
  icon: any;
  color: string;
  badge: string;
  adminOnly?: boolean;
}

const PORTALS: PortalLink[] = [
  {
    id: "portal",
    title: "Customer Portal",
    subtitle: "Rooftop Solar & Net-Metering",
    href: "/portal",
    icon: User,
    color: "from-amber-500 to-orange-500 text-amber-500",
    badge: "Citizen"
  },
  {
    id: "business",
    title: "Business & EPC",
    subtitle: "CRM, BOM, Quotations & Finance",
    href: "/business/dashboard",
    icon: ShieldCheck,
    color: "from-blue-600 to-indigo-600 text-blue-600",
    badge: "Admin Only",
    adminOnly: true
  },
  {
    id: "installer",
    title: "Field Installer",
    subtitle: "Dispatch, Checklist & Commissioning",
    href: "/installer",
    icon: HardHat,
    color: "from-emerald-600 to-teal-600 text-emerald-600",
    badge: "Field Ops"
  }
];

export default function PortalSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Safely read user session
  const storedUserJson = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return sessionStorage.getItem("solarx_user") || localStorage.getItem("solarx_user");
      } catch {
        return null;
      }
    },
    () => null
  );

  const currentUser = useMemo(() => {
    if (!storedUserJson) return null;
    try {
      return JSON.parse(storedUserJson) as { role?: string; email?: string; name?: string };
    } catch {
      return null;
    }
  }, [storedUserJson]);

  const isAdmin = useMemo(() => {
    if (!currentUser?.role) return false;
    const r = currentUser.role.toLowerCase();
    return r === "admin" || r === "super admin" || currentUser.email === "solar@admin.com" || currentUser.email === "admin@solarx.in";
  }, [currentUser]);

  // Only admins can see and access the cross-portal switcher pill
  if (!isAdmin) {
    return null;
  }

  // Determine active portal based on pathname
  const activePortal = PORTALS.find(p => pathname?.startsWith(`/${p.id}`)) || PORTALS[0];
  const ActiveIcon = activePortal.icon;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold shadow-sm transition-all hover:scale-[1.02]"
        title="Switch Portal"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <ActiveIcon className="w-3.5 h-3.5 text-white" />
        <span className="hidden sm:inline">{activePortal.title}</span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200/80 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Cross-Portal Switcher
              </span>
              <span className="text-[10px] bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded-full border border-blue-100">
                {isAdmin ? "Admin Access" : "Standard User"}
              </span>
            </div>

            <div className="mt-1 space-y-1">
              {PORTALS.map(portal => {
                const Icon = portal.icon;
                const isCurrent = portal.id === activePortal.id;
                const isLocked = portal.adminOnly && !isAdmin;

                if (isLocked) {
                  return (
                    <div
                      key={portal.id}
                      className="flex items-start gap-3 p-2.5 rounded-xl opacity-60 bg-slate-50 border border-slate-100 cursor-not-allowed select-none"
                      title="Restricted: Administrator access required"
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-slate-200 text-slate-400">
                        <Lock className="w-4 h-4 text-slate-500" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-500 truncate flex items-center gap-1.5">
                            {portal.title}
                          </span>
                          <span className="text-[9px] font-bold text-rose-600 bg-rose-50 border border-rose-200/60 px-1.5 py-0.2 rounded-full">
                            Admin Only
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          Requires Admin Privileges
                        </p>
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={portal.id}
                    href={portal.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-start gap-3 p-2.5 rounded-xl transition-all ${
                      isCurrent
                        ? "bg-slate-100/90 border border-slate-200 shadow-xs"
                        : "hover:bg-slate-50 border border-transparent"
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isCurrent ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {portal.title}
                        </span>
                        {isCurrent ? (
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                            Active
                          </span>
                        ) : (
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {portal.subtitle}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
