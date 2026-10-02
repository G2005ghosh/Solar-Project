"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, BarChart2, Folder, HardHat, Wrench, 
  Presentation, IndianRupee, Scan, Layers, 
  Radio, TrendingUp, MessageSquare, 
  CheckCircle, LogOut 
} from "lucide-react";

export default function BusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const operationsLinks = [
    { name: "Dashboard", href: "/business", icon: Home },
    { name: "Leads & customers", href: "/business/leads", icon: BarChart2 },
    { name: "Projects", href: "/business/projects", icon: Folder },
    { name: "Field team", href: "/business/field-team", icon: HardHat },
    { name: "Service requests", href: "/business/service", icon: Wrench },
  ];

  const commercialLinks = [
    { name: "Quotations", href: "/business/quotations", icon: Presentation },
    { name: "Finance & accounts", href: "/business/finance", icon: IndianRupee },
    { name: "Site Designer", href: "/business/designer", icon: Scan },
    { name: "All tools", href: "/business/tools", icon: Layers },
  ];

  const workspaceLinks = [
    { name: "Solar AI", href: "/business/ai", icon: Radio },
    { name: "Insights", href: "/business/insights", icon: TrendingUp },
    { name: "Team & settings", href: "/business/settings", icon: Layers },
  ];

  const NavLink = ({ link }: { link: any }) => {
    const isActive = pathname === link.href;
    const Icon = link.icon;
    
    return (
      <Link 
        href={link.href} 
        className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors mb-1 ${
          isActive 
            ? "bg-[#2563eb] text-white rounded-r-full mr-4 shadow-sm" 
            : "text-slate-700 hover:bg-black/5 hover:text-slate-900 mx-2 rounded-md"
        }`}
      >
        <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
        {link.name}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <aside className="w-64 bg-white border-r border-black/10 flex flex-col justify-between h-screen sticky top-0 overflow-y-auto">
        <div>
          <div className="p-6 pb-2">
            <Link href="/">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">SolarX</h1>
            </Link>
          </div>
          
          <nav className="space-y-6 mt-4 mb-8">
            {/* OPERATIONS */}
            <div>
              <p className="px-6 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Operations</p>
              <div className="flex flex-col">
                {operationsLinks.map(link => <NavLink key={link.name} link={link} />)}
              </div>
            </div>

            {/* COMMERCIAL & DESIGN */}
            <div>
              <p className="px-6 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Commercial & Design</p>
              <div className="flex flex-col">
                {commercialLinks.map(link => <NavLink key={link.name} link={link} />)}
              </div>
            </div>

            {/* WORKSPACE */}
            <div>
              <p className="px-6 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Workspace</p>
              <div className="flex flex-col">
                {workspaceLinks.map(link => <NavLink key={link.name} link={link} />)}
              </div>
            </div>
          </nav>
        </div>

        <div className="p-4 border-t border-black/10 space-y-1 mb-4">
          <Link href="#" className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-black/5 rounded-md transition-colors">
            <MessageSquare className="w-4 h-4 text-slate-500" />
            Help & support
          </Link>
          <Link href="#" className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-black/5 rounded-md transition-colors">
            <CheckCircle className="w-4 h-4 text-slate-500" />
            Take a tour
          </Link>
          <Link href="/login" className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-black/5 rounded-md transition-colors mt-2">
            <LogOut className="w-4 h-4 text-slate-500" />
            Sign out
          </Link>
        </div>
      </aside>
      
      <main className="flex-1 overflow-y-auto bg-slate-50">
        {children}
      </main>
    </div>
  );
}
