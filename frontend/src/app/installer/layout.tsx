"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sun, Calendar, LayoutDashboard, ClipboardList, LogOut, Wrench, Bell, RefreshCw, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import InstallerHeader from "@/components/layout/InstallerHeader";
import RequireSession from "@/components/auth/RequireSession";

function getUnreadCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    const savedState: Record<string, { read: boolean; deleted: boolean }> = JSON.parse(
      sessionStorage.getItem("apnasolar_notif_state") || "{}"
    );
    const savedTeam = sessionStorage.getItem("apnasolar_field_team");

    let total = 0;

    if (savedTeam) {
      const team: { id: string; assignedProjectId?: string; task?: string }[] = JSON.parse(savedTeam);
      const me = team[0];
      if (me?.assignedProjectId) {
        const id = `assign-${me.assignedProjectId}`;
        if (!savedState[id]?.read && !savedState[id]?.deleted) total++;
      }
      if (me?.task) {
        const id = `task-${me.id}`;
        if (!savedState[id]?.read && !savedState[id]?.deleted) total++;
      }
    }

    return total;
  } catch {
    return 0;
  }
}

export default function InstallerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<{ name: string; role: string } | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include"
      });
    } catch (e) {
      console.warn(e);
    }
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("apnasolar_token");
      sessionStorage.removeItem("apnasolar_user");
      sessionStorage.removeItem("apnasolar_token");
      sessionStorage.removeItem("apnasolar_user");
    }
    router.push("/login");
  };

  useEffect(() => {
    queueMicrotask(() => {
      const storedUser = sessionStorage.getItem("apnasolar_user");
      if (storedUser) {
        try {
          const u = JSON.parse(storedUser);
          if (u.name) {
            setCurrentUser({ name: u.name, role: u.role || "Lead Installer" });
            setUnreadCount(getUnreadCount());
            return;
          }
        } catch {}
      }

      const savedTeam = sessionStorage.getItem("apnasolar_field_team");
      if (savedTeam) {
        try {
          const team: { name: string; role: string }[] = JSON.parse(savedTeam);
          if (team.length > 0) setCurrentUser(team[0]);
        } catch {}
      }
      setUnreadCount(getUnreadCount());
    });

    const handleStorage = () => setUnreadCount(getUnreadCount());
    window.addEventListener("storage", handleStorage);
    const interval = setInterval(() => setUnreadCount(getUnreadCount()), 3000);

    return () => {
      window.removeEventListener("storage", handleStorage);
      clearInterval(interval);
    };
  }, []);

  const navLinks = [
    { name: "Dashboard", href: "/installer", icon: LayoutDashboard },
    { name: "Schedule", href: "/installer/schedule", icon: Calendar },
    { name: "Active Jobs", href: "/installer/jobs", icon: Wrench },
    { name: "Reports", href: "/installer/reports", icon: ClipboardList },
    { name: "Notifications", href: "/installer/notifications", icon: Bell },
    { name: "Profile", href: "/installer/profile", icon: UserCheck },
  ];

  return (
    <RequireSession allowedRoles={["Installer"]}>
    <div className="min-h-screen bg-slate-50 flex font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between h-screen sticky top-0 overflow-y-auto">
        <div>
          <div className="p-6 pb-2 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Sun className="w-6 h-6 text-[#2563eb]" />
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">ApnaSolar <span className="text-sm font-medium text-slate-500 ml-2 border-l border-slate-300 pl-2">Field</span></h1>
            </Link>
          </div>
          
          <nav className="space-y-2 mt-8 mb-8">
            <div className="flex flex-col">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.name === "Active Jobs" && pathname.startsWith("/installer/job"));
                const Icon = link.icon;
                return (
                  <Link 
                    key={link.name} 
                    href={link.href}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors mb-1 ${
                      isActive 
                        ? "bg-[#2563eb] text-white rounded-r-full mr-4 shadow-sm" 
                        : "text-slate-700 hover:bg-black/5 hover:text-slate-900 mx-2 rounded-md"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-slate-500"}`} />
                    <span className="flex-1">{link.name}</span>
                    {link.name === "Notifications" && unreadCount > 0 && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${isActive ? "bg-white text-blue-600" : "bg-blue-100 text-blue-600"}`}>
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 mb-4">
          <Link href="/installer/profile" className="flex items-center gap-3 px-4 py-3 mb-4 bg-slate-50 hover:bg-blue-50/70 border border-slate-100 rounded-xl overflow-hidden transition-colors group">
             <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold shrink-0 shadow-sm shadow-blue-500/20 group-hover:scale-105 transition-transform">
               {currentUser?.name ? currentUser.name.trim().split(/\s+/).map(n => n[0]).slice(0, 2).join('').toUpperCase() : "IT"}
             </div>
             <div className="min-w-0 flex-1">
               <div className="text-sm font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                 {currentUser ? currentUser.name : "Installer Specialist"}
               </div>
               <div className="text-xs text-slate-500 truncate">{currentUser ? currentUser.role : "Lead Installer"}</div>
             </div>
          </Link>
          <Button onClick={handleLogout} variant="ghost" className="w-full justify-start text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl h-12">
            <LogOut className="w-5 h-5 mr-2 text-rose-500" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Area with Unified Header */}
      <main className="flex-1 flex flex-col h-screen min-w-0 bg-slate-50 overflow-x-hidden">
        <InstallerHeader />
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
    </RequireSession>
  );
}