"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Calendar, LayoutDashboard, ClipboardList, LogOut, Wrench, Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";

function getUnreadCount(): number {
  const savedState: Record<string, { read: boolean; deleted: boolean }> = JSON.parse(
    localStorage.getItem("solarx_notif_state") || "{}"
  );
  const savedTeam = localStorage.getItem("solarx_field_team");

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
}

export default function InstallerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<{ name: string; role: string } | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    Promise.resolve().then(() => {
      const savedTeam = localStorage.getItem("solarx_field_team");
      if (savedTeam) {
        const team: { name: string; role: string }[] = JSON.parse(savedTeam);
        if (team.length > 0) setCurrentUser(team[0]);
      }
      setUnreadCount(getUnreadCount());
    });

    const handleStorage = () => setUnreadCount(getUnreadCount());
    window.addEventListener("storage", handleStorage);
    const interval = setInterval(() => setUnreadCount(getUnreadCount()), 2000);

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
    { name: "Profile", href: "/installer/profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between h-screen sticky top-0 overflow-y-auto">
        <div>
          <div className="p-6 pb-2">
            <Link href="/" className="flex items-center gap-2">
              <Sun className="w-6 h-6 text-[#2563eb]" />
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">SolarX <span className="text-sm font-medium text-slate-500 ml-2 border-l border-slate-300 pl-2">Tech</span></h1>
            </Link>
          </div>
          
          <nav className="space-y-2 mt-8 mb-8">
            <div className="flex flex-col">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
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
          <Link href="/installer/profile" className="flex items-center gap-3 px-4 py-3 mb-4 bg-slate-50 hover:bg-blue-50 rounded-xl overflow-hidden transition-colors group">
             <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
               {currentUser ? currentUser.name.charAt(0) : "M"}
             </div>
             <div className="min-w-0 flex-1">
               <div className="text-sm font-bold text-slate-900 truncate group-hover:text-blue-700 transition-colors">{currentUser ? currentUser.name : "Mike Tech"}</div>
               <div className="text-xs text-slate-500 truncate">{currentUser ? currentUser.role : "Lead Installer"}</div>
             </div>
             <User className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
          </Link>
          <Link href="/login">
            <Button variant="ghost" className="w-full justify-start text-slate-600 hover:text-slate-900 hover:bg-black/5 rounded-xl h-12">
              <LogOut className="w-5 h-5 mr-2" /> Sign Out
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-slate-50 p-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

