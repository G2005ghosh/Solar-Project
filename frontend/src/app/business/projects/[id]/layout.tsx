"use client";

import React, { use } from "react";
import { ArrowLeft, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ProjectLayout({ 
  children,
  params 
}: { 
  children: React.ReactNode,
  params: Promise<{ id: string }>
}) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;
  const pathname = usePathname();

  const project = {
    id: projectId,
    name: "Smith Residence",
    status: "Installation",
    dueDate: "Oct 25, 2026"
  };

  const tabs = [
    { name: "Overview", path: `/business/projects/${projectId}/overview` },
    { name: "Assign", path: `/business/projects/${projectId}/assign` },
    { name: "Survey", path: `/business/projects/${projectId}/survey` },
    { name: "Design", path: `/business/projects/${projectId}/design` },
    { name: "BOM", path: `/business/projects/${projectId}/bom` },
    { name: "Materials", path: `/business/projects/${projectId}/materials` },
    { name: "Quote", path: `/business/projects/${projectId}/quote` },
    { name: "Documents", path: `/business/projects/${projectId}/documents` },
    { name: "Subsidies", path: `/business/projects/${projectId}/subsidy-netmetering` },
    { name: "Timeline", path: `/business/projects/${projectId}/timeline` },
    { name: "Review", path: `/business/projects/${projectId}/review` },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Shared Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/business/projects" className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors shadow-sm shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{project.name}</h1>
                <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/20 text-xs font-bold uppercase tracking-wider shadow-sm whitespace-nowrap">
                  {project.status}
                </span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1">Project ID: {project.id} • Due {project.dueDate}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold transition-all shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700">
              <Settings className="w-4 h-4" /> Manage
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto hide-scrollbar gap-2 py-2 border-b border-slate-200 dark:border-slate-800">
          {tabs.map(tab => {
            const isActive = pathname === tab.path;
            return (
              <Link 
                key={tab.name}
                href={tab.path}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-colors ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.name}
              </Link>
            );
          })}
        </div>

        {/* Page Content */}
        <div className="pt-2">
          {children}
        </div>

      </div>
    </div>
  );
}
