"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Calendar, LayoutDashboard, ClipboardList, LogOut, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InstallerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navLinks = [
    { name: "Dashboard", href: "/installer", icon: LayoutDashboard },
    { name: "Schedule", href: "/installer/schedule", icon: Calendar },
    { name: "Active Jobs", href: "/installer/jobs", icon: Wrench },
    { name: "Reports", href: "/installer/reports", icon: ClipboardList },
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
                    {link.name}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 mb-4">
          <div className="flex items-center gap-3 px-4 py-3 mb-4 bg-slate-50 rounded-xl">
             <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">M</div>
             <div>
               <div className="text-sm font-bold text-slate-900">Mike Tech</div>
               <div className="text-xs text-slate-500">Lead Installer</div>
             </div>
          </div>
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
