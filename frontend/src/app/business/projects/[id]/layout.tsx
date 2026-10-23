"use client";

import React, { use, useState, useRef, useEffect } from "react";
import { ArrowLeft, Settings, ChevronDown, Edit2, Archive, Trash2, CheckCircle } from "lucide-react";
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
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [projectStatus, setProjectStatus] = useState("Installation");
  const [project, setProject] = useState({
    id: projectId,
    name: "Loading...",
    dueDate: "Oct 25, 2026"
  });

  useEffect(() => {
    // Read projects from sessionStorage safely
    Promise.resolve().then(() => {
      const saved = sessionStorage.getItem("apnasolar_projects");
      if (saved) {
        const allProjects = JSON.parse(saved);
        const found = allProjects.find((p: { id: string; name: string; status: string }) => p.id === projectId);
        if (found) {
          setProject({
            id: found.id,
            name: found.name,
            dueDate: "Oct 25, 2026" // Keeping static for design purposes
          });
          setProjectStatus(found.status.toUpperCase());
        } else {
          // Fallback if not found
          setProject({ id: projectId, name: "Smith Residence", dueDate: "Oct 25, 2026" });
        }
      }
    });
  }, [projectId]);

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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-50">
          <div className="flex items-center gap-4">
            <Link href="/business/projects" className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors shadow-sm shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{project.name}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm whitespace-nowrap border ${
                  projectStatus === 'Completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20' : 
                  'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:border-blue-500/20'
                }`}>
                  {projectStatus}
                </span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1">Project ID: {project.id} • Due {project.dueDate}</p>
            </div>
          </div>
          
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-full border text-slate-700 dark:text-slate-300 font-bold transition-all shadow-sm ${
                isMenuOpen ? 'bg-slate-100 border-slate-300 dark:bg-slate-700 dark:border-slate-600' : 'bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Settings className="w-4 h-4" /> Manage <ChevronDown className="w-4 h-4 opacity-50" />
            </button>

            {/* Dropdown Menu */}
            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                <div className="p-2 space-y-1">
                  <button 
                    onClick={() => {
                      const newName = prompt("Edit Project Name:", project.name);
                      setIsMenuOpen(false);
                      if (newName) alert(`Project name updated to: ${newName}`);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" /> Edit Details
                  </button>
                  <button 
                    onClick={() => {
                      setProjectStatus("Completed");
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Mark as Completed
                  </button>
                  <button 
                    onClick={() => {
                      alert("Project archived.");
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <Archive className="w-4 h-4 text-slate-400" /> Archive Project
                  </button>
                </div>
                <div className="p-2 border-t border-slate-100 dark:border-slate-700/50">
                  <button 
                    onClick={() => {
                      if(confirm("Are you sure you want to delete this project? This cannot be undone.")) {
                        alert("Project deleted.");
                      }
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" /> Delete Project
                  </button>
                </div>
              </div>
            )}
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