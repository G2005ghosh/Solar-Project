"use client";

import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MapPin, Clock, Battery, Calendar, CheckSquare, Plus, 
  Activity, ArrowRight, MoreVertical, LayoutGrid, List, Search, X, Inbox
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { resolveProjectProgress } from "@/lib/projectProgress";

type ProjectStatus = "Site Survey" | "Permitting" | "Installation" | "Inspection" | "Completed";

interface Project {
  id: string;
  name: string;
  size: string;
  type: "Residential" | "Commercial" | "Agricultural";
  address: string;
  status: ProjectStatus;
  progress: number;
  daysLeft: number;
  team: string[];
  assignedTechIds?: string[];
}

interface TeamMember {
  id: string;
  name: string;
  role?: string;
  location?: string;
  assignedProjectId?: string;
  task?: string;
  status?: string;
}

interface RawStoredProject {
  id?: string;
  name?: string;
  title?: string;
  size?: string;
  panels?: number | string;
  type?: "Residential" | "Commercial" | "Agricultural";
  address?: string;
  status?: string;
  progress?: number;
  daysLeft?: number;
  team?: string[];
  assignedTechIds?: string[];
}

const DUMMY_PROJECTS: Project[] = [];

export default function ProjectsPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Assign Tech Modal State
  const [fieldTeam, setFieldTeam] = useState<TeamMember[]>([]);
  const [assigningProject, setAssigningProject] = useState<Project | null>(null);
  const [assignTechId, setAssignTechId] = useState<string>("");

  useEffect(() => {
    let isMounted = true;
    async function loadProjects() {
      try {
        const dbProjects = await api.get<any[]>('/business/projects');
        if (isMounted && Array.isArray(dbProjects) && dbProjects.length > 0) {
          const normalized: Project[] = dbProjects.map((p: any) => ({
            id: p.id || `PRJ-${Math.floor(100 + Math.random() * 900)}`,
            name: p.title || p.name || "Residential Solar Installation",
            size: p.system_capacity_kw ? `${parseFloat(p.system_capacity_kw)} kW` : (p.panels ? `${(Number(p.panels) * 0.54).toFixed(1)} kW` : "6.5 kW"),
            type: p.type || "Residential",
            address: p.address || "Location Unspecified",
            status: ((p.status === "SURVEY_SCHEDULED" ? "Site Survey" : p.status === "COMPLETED" ? "Completed" : p.status) || "Site Survey") as ProjectStatus,
            progress: resolveProjectProgress(p),
            daysLeft: typeof p.daysLeft === "number" ? p.daysLeft : (p.status === "SURVEY_SCHEDULED" || p.phase === "survey" ? 0 : 10),
            team: Array.isArray(p.team) ? p.team : [p.assigned_to ? p.assigned_to.split(' ')[0] : "UN"],
            assignedTechIds: p.assigned_user_id ? [p.assigned_user_id] : []
          }));
          setProjects(normalized);
          sessionStorage.setItem("apnasolar_projects", JSON.stringify(normalized));
        }
      } catch (err) {
        console.warn('Backend business projects query failed, checking cache:', err);
      }

      try {
        const teamData = await api.get<TeamMember[]>('/business/field-team');
        if (isMounted && Array.isArray(teamData)) {
          setFieldTeam(teamData.map((m: any) => ({
            id: m.id,
            name: m.name,
            role: m.role,
            location: m.location,
            assignedProjectId: m.assignedProjectId,
            task: m.task,
            status: m.status,
          })));
        }
      } catch {
        if (isMounted) setFieldTeam([]);
      }

      const saved = sessionStorage.getItem("apnasolar_projects");
      if (saved && isMounted && projects.length === 0) {
        try {
          const parsed: RawStoredProject[] = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const normalized: Project[] = parsed.map((p) => ({
              id: p.id || `PRJ-${Math.floor(100 + Math.random() * 900)}`,
              name: p.name || p.title || "Unnamed Project",
              size: p.size || (p.panels ? `${(Number(p.panels) * 0.54).toFixed(1)} kW` : "6.5 kW"),
              type: p.type || "Residential",
              address: p.address || "Location Unspecified",
              status: ((p.status === "SURVEY_SCHEDULED" ? "Site Survey" : p.status === "COMPLETED" ? "Completed" : p.status) || "Site Survey") as ProjectStatus,
              progress: resolveProjectProgress(p),
              daysLeft: typeof p.daysLeft === "number" ? p.daysLeft : 14,
              team: Array.isArray(p.team) ? p.team : ["RK"]
            }));
            setProjects(normalized);
          }
        } catch (e) {
          console.error(e);
        }
      }

      const savedTeam = sessionStorage.getItem("apnasolar_field_team");
      if (savedTeam && isMounted) {
        try {
          setFieldTeam(JSON.parse(savedTeam));
        } catch {
          // ignore
        }
      }
    }

    loadProjects();
    return () => { isMounted = false; };
  }, []);

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningProject || !assignTechId) return;

    const tech = fieldTeam.find(t => t.id === assignTechId);
    if (!tech) return;

    try {
      await api.post('/business/assignments', {
        projectId: assigningProject.id,
        technicianId: tech.id,
        task: `Assigned to ${assigningProject.name}`,
        status: 'Assigned',
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save assignment');
      return;
    }

    const initials = tech.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2);

    const updatedProjects = projects.map(p => {
      if (p.id === assigningProject.id) {
        const currentTeam = p.team?.includes("UN") ? [] : (p.team || []);
        return {
          ...p,
          team: currentTeam.includes(initials) ? currentTeam : [...currentTeam, initials],
          assignedTechIds: [tech.id]
        };
      }
      return p;
    });

    const updatedTeam = fieldTeam.map(t => {
      if (t.id === tech.id) {
        return {
          ...t,
          location: assigningProject.name,
          assignedProjectId: assigningProject.id,
          task: `Assigned to ${assigningProject.type} project`,
          status: "Assigned"
        };
      }
      return t;
    });

    setProjects(updatedProjects);
    setFieldTeam(updatedTeam);
    sessionStorage.setItem("apnasolar_projects", JSON.stringify(updatedProjects));
    sessionStorage.setItem("apnasolar_field_team", JSON.stringify(updatedTeam));
    toast.success(`${tech.name} assigned to ${assigningProject.name}`);
    setAssigningProject(null);
    setAssignTechId("");
  };

  const filteredProjects = projects.filter(p => {
    const pName = (p.name || '').toLowerCase();
    const pAddr = (p.address || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    return pName.includes(query) || pAddr.includes(query);
  });

  const pipelineKw = projects.reduce((sum, p) => {
    const n = parseFloat(String(p.size).replace(/[^\d.]/g, ''));
    return sum + (Number.isFinite(n) ? n : 0);
  }, 0);
  const avgProgress = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
    : 0;
  const pendingSurveys = projects.filter((p) => p.status === "Site Survey").length;
  const metrics = [
    { title: "Active Projects", value: String(projects.length), trend: `${pendingSurveys} in survey`, icon: Activity, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Total Pipeline", value: `${pipelineKw.toFixed(1)} kW`, trend: "From live jobs", icon: Battery, color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { title: "Avg Completion", value: `${avgProgress}%`, trend: pendingSurveys === projects.length && projects.length > 0 ? "Survey booked" : "Across pipeline", icon: Clock, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "Pending Surveys", value: String(pendingSurveys), trend: pendingSurveys ? "Visit not done yet" : "None waiting", icon: CheckSquare, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  const getStatusColor = (status: ProjectStatus) => {
    switch (status) {
      case "Site Survey": return "text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-900/20";
      case "Permitting": return "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/20";
      case "Installation": return "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20";
      case "Inspection": return "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20";
      case "Completed": return "text-slate-600 bg-slate-50 dark:text-slate-400 dark:bg-slate-900/20";
      default: return "text-slate-600 bg-slate-50";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8"
      >
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
            Active Projects
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm md:text-base">
            Track and manage your ongoing solar installations pipeline.
          </p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Link
            href="/business/projects/inbox"
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold shadow-sm transition-all"
          >
            <Inbox className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Inbox</span>
          </Link>
          <Link 
            href="/business/projects/new"
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all"
          >
            <Plus className="w-5 h-5" />
            <span className="font-semibold">New Project</span>
          </Link>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {metrics.map((metric, i) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${metric.bg} ${metric.color}`}>
                <metric.icon className="w-6 h-6" />
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300`}>
                {metric.trend}
              </span>
            </div>
            <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{metric.title}</h3>
            <p className="text-2xl font-bold text-slate-800 dark:text-white">{metric.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Controls */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6"
      >
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search projects or addresses..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:text-white"
          />
        </div>
        
        <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-auto">
          <button 
            onClick={() => setViewMode("grid")}
            className={`flex-1 sm:flex-none p-2 rounded-lg flex items-center justify-center transition-all ${viewMode === "grid" ? "bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setViewMode("list")}
            className={`flex-1 sm:flex-none p-2 rounded-lg flex items-center justify-center transition-all ${viewMode === "list" ? "bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Projects Grid */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}
      >
        {filteredProjects.map((project, i) => (
          <motion.div 
            key={project.id}
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, delay: i * 0.05 }}
            className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all group ${viewMode === "list" ? "flex items-center gap-6" : "flex flex-col"}`}
          >
            <div className={`flex justify-between items-start ${viewMode === "list" ? "w-1/3" : "mb-5"}`}>
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {project.name}
                </h3>
                <div className="flex items-center gap-2 mt-2 text-xs font-medium">
                  <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md">
                    {project.size}
                  </span>
                  <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md">
                    {project.type}
                  </span>
                </div>
              </div>
              <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            <div className={`space-y-3 ${viewMode === "list" ? "w-1/3" : "mb-6"}`}>
              <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
                <MapPin className="w-4 h-4 mr-2.5 text-slate-400" />
                <span className="truncate">{project.address}</span>
              </div>
              <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
                <Calendar className="w-4 h-4 mr-2.5 text-slate-400" />
                {project.status === "Site Survey" && project.progress < 20
                  ? "Survey visit pending"
                  : `Est. ${project.daysLeft} days remaining`}
              </div>
            </div>

            <div className={`mt-auto ${viewMode === "list" ? "w-1/3 flex flex-col justify-center" : ""}`}>
              <div className="flex justify-between items-center mb-3">
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
                <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                  {project.progress}%
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${project.progress}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full"
                />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex -space-x-2">
                  {project.team.map((initials, idx) => (
                    <div key={idx} className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/50 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-bold text-blue-700 dark:text-blue-300">
                      {initials}
                    </div>
                  ))}
                  <div 
                    onClick={() => setAssigningProject(project)}
                    className="w-7 h-7 rounded-full bg-slate-50 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-medium text-slate-500 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                  </div>
                </div>
                <Link 
                  href={`/business/projects/${project.id}`}
                  className="flex items-center text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  Details <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Assign Technician Modal */}
      <AnimatePresence>
        {assigningProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setAssigningProject(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Assign Technician</h3>
                <button onClick={() => setAssigningProject(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 p-2 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAssignSubmit} className="p-6 space-y-5">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                    Assign a field team member to <strong className="text-slate-900 dark:text-white">{assigningProject.name}</strong>.
                  </p>
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Select Available Technician</label>
                  <select 
                    required 
                    value={assignTechId}
                    onChange={(e) => setAssignTechId(e.target.value)}
                    className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white appearance-none cursor-pointer font-medium text-sm"
                  >
                    <option value="" disabled>-- Select a technician --</option>
                    {fieldTeam.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.role}) - {t.status}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="pt-2 flex gap-3">
                  <button type="button" onClick={() => setAssigningProject(null)} className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={!assignTechId} className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    Assign to Project
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* New Project Modal (Legacy) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Create New Project</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const newProject: Project = {
                  id: `PRJ-${Math.floor(Math.random() * 900) + 100}`,
                  name: "New Client Site",
                  size: "10 kW",
                  type: "Residential",
                  address: "Pending Address",
                  status: "Site Survey",
                  progress: 0,
                  daysLeft: 30,
                  team: ["UN"]
                };
                const updatedProjects = [newProject, ...projects];
                setProjects(updatedProjects);
                sessionStorage.setItem("apnasolar_projects", JSON.stringify(updatedProjects));
                setIsModalOpen(false);
              }} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Project Name</label>
                  <input required type="text" placeholder="e.g. Miller Residence" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">System Size (kW)</label>
                    <input required type="text" placeholder="8.5" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Type</label>
                    <select className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white cursor-pointer">
                      <option>Residential</option>
                      <option>Commercial</option>
                      <option>Agricultural</option>
                    </select>
                  </div>
                </div>
                
                <div className="pt-4 flex items-center justify-end gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-500/25 transition-all">
                    Create Project
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}