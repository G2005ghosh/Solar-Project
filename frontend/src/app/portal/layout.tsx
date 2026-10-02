"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { name: "Overview", href: "/portal" },
    { name: "My System", href: "/portal/monitoring" },
    { name: "Billing & Savings", href: "/portal/payments" },
    { name: "Documents", href: "/portal/documents" }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 glass border-r border-black/10 flex flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="p-6">
            <Link href="/" className="flex items-center gap-2">
              <Sun className="w-6 h-6 text-primary" />
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">SolarX</h1>
            </Link>
          </div>
          <nav className="px-4 space-y-4 mt-6">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className={`flex w-full px-4 py-2.5 rounded-2xl font-medium items-center transition-colors ${
                    isActive 
                      ? "bg-[#2563eb] text-[#0f172a] hover:bg-[#2563eb]/90 shadow-sm" 
                      : "text-slate-600 hover:text-slate-900 hover:bg-black/5"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-black/10">
          <Link href="/login">
            <Button variant="ghost" className="w-full justify-start text-slate-600 hover:text-slate-900 hover:bg-black/5 rounded-2xl">
              <LogOut className="w-4 h-4 mr-2" /> Sign Out
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
