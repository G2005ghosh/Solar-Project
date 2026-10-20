"use client";

import React, { useState, useSyncExternalStore, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Bell, LogOut, ShieldCheck, ChevronDown, User, Sparkles, Radio, RefreshCw } from "lucide-react";
import PortalSwitcher from "./PortalSwitcher";

export default function PortalHeader() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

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
          sessionStorage.getItem("solarx_user") ||
          localStorage.getItem("solarx_user") ||
          sessionStorage.getItem("solarx_registered_user") ||
          localStorage.getItem("solarx_registered_user") ||
          localStorage.getItem("solarx_customer_profile")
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

  const displayName = (isMounted && activeUser?.name) || "SolarX User";
  const displayRole = (isMounted && activeUser?.role) || "Citizen";
  const displayEmail = (isMounted && activeUser?.email) || "citizen@solarx.in";

  // Derive initials (e.g. "SolarX User" -> "SU")
  const initials = useMemo(() => {
    if (!displayName) return "SU";
    const parts = displayName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return displayName.slice(0, 2).toUpperCase();
  }, [displayName]);

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include"
      });
    } catch (e) {
      console.warn("Logout error:", e);
    }
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("solarx_token");
      sessionStorage.removeItem("solarx_user");
      sessionStorage.removeItem("solarx_registered_user");
      localStorage.removeItem("solarx_token");
      localStorage.removeItem("solarx_user");
    }
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-4 flex-1">
        {/* Search Bar */}
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search projects, quotations, documents..." 
            className="w-full bg-slate-100/70 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-sm rounded-full pl-10 pr-10 py-2 transition-all outline-none text-slate-700 placeholder:text-slate-400 font-medium"
          />
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded text-center">
            /
          </div>
        </div>

        {/* Quick Portal Badge / Status */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/60 text-xs font-semibold text-emerald-700">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Grid Connected</span>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 ml-4 shrink-0">
        {/* Cross-Portal Switcher */}
        <PortalSwitcher />

        {/* Solar AI Pill matching image */}
        <Link 
          href="/portal/solar-ai" 
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold border border-slate-200/60 shadow-xs transition-all hover:scale-[1.02]"
        >
          <Radio className="w-4 h-4 text-slate-600" />
          <span>Solar AI</span>
        </Link>

        {/* Site Designer CTA */}
        <Link href="/portal/site-designer" className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/80 rounded-full transition-colors border border-blue-200/50">
          <Sparkles className="w-3.5 h-3.5" />
          <span>3D Site Designer</span>
        </Link>

        {/* Quick Refresh Point */}
        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined") {
              window.location.reload();
            }
          }}
          className="relative w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-blue-600 transition-colors"
          title="Refresh Page"
        >
          <RefreshCw className="w-3.5 h-3.5 active:animate-spin" />
        </button>

        {/* Notifications */}
        <Link 
          href="/portal/notifications"
          className="relative w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full"></span>
        </Link>

        {/* Divider */}
        <div className="w-px h-8 bg-slate-200 hidden sm:block"></div>

        {/* User Profile with Dropdown */}
        <div className="relative">
          <button 
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-3 text-left group p-1 rounded-xl hover:bg-slate-50 transition-colors"
          >
            {/* Circular Avatar */}
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              {initials}
            </div>

            {/* Name + Shield Role */}
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
                  {displayName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform" />
              </div>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-blue-600">
                <ShieldCheck className="w-3 h-3 text-blue-600" />
                <span>{displayRole}</span>
              </div>
            </div>
          </button>

          {/* Profile Dropdown Menu */}
          {menuOpen && (
            <>
              <div 
                className="fixed inset-0 z-30" 
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-bold text-slate-900">{displayName}</p>
                  <p className="text-xs text-slate-500 truncate">{displayEmail}</p>
                  <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200/60 text-[10px] font-semibold text-blue-700">
                    <ShieldCheck className="w-3 h-3 text-blue-600" />
                    {displayRole} • Verified
                  </div>
                </div>

                <div className="p-1">
                  <Link
                    href="/portal/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    <span>My Account &amp; Profile</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
