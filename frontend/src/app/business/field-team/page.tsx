"use client";

import { api } from "@/lib/api";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  Users, MapPin, Phone, CheckCircle2, Clock, 
  HardHat, Plus, Search, Sparkles, ArrowRight,
  BatteryCharging, Wrench, ShieldCheck, Zap, X
} from "lucide-react";

const DUMMY_TEAM: any[] = [];

function getTeamMetrics(teamList: any[]) {
  const total = teamList.length;
  const onSite = teamList.filter(t => t.status === 'On Site Survey' || t.status === 'Inspecting').length;
  const available = teamList.filter(t => t.status === 'Available').length;
  const inTransit = teamList.filter(t => t.status === 'In Transit').length;

  return [
    { title: "Total Technicians", value: total.toString(), icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Active on Site", value: onSite.toString(), icon: Zap, color: "text-amber-500", bg: "bg-amber-500/10" },
    { title: "Available Now", value: available.toString(), icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "In Transit", value: inTransit.toString(), icon: Clock, color: "text-purple-500", bg: "bg-purple-500/10" },
  ];
}

export default function FieldTeamPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [team, setTeam] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  
  // Modal State
  const [assigningTech, setAssigningTech] = useState<any | null>(null);
  const [dispatchForm, setDispatchForm] = useState({
    projectId: "",
    task: "Complete Panel Installation",
    status: "In Transit"
  });

  React.useEffect(() => {
    let isMounted = true;

    async function fetchTeamAndProjects() {
      // 1. Fetch real team from backend database
      try {
        const teamData = await api.get<any[]>('/business/team');
        if (isMounted && Array.isArray(teamData) && teamData.length > 0) {
          // Filter field-related roles
          const fieldRoles = ['Field Lead', 'Lead Tech', 'Installer', 'Electrician', 'Surveyor', 'Engineer'];
          const fieldMembers = teamData.filter(u => 
            fieldRoles.some(r => (u.role || '').toLowerCase().includes(r.toLowerCase()))
          );

          const roleColors: Record<string, string> = {
            'Field Lead': 'text-blue-500 bg-blue-500/10 border-blue-500/20',
            'Lead Tech': 'text-amber-500 bg-amber-500/10 border-amber-500/20',
            'Installer': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
            'Surveyor': 'text-purple-500 bg-purple-500/10 border-purple-500/20',
          };

          const mapped = (fieldMembers.length > 0 ? fieldMembers : teamData).map((m: any, idx: number) => ({
            id: m.id || `TM-${idx + 1}`,
            name: m.name || 'Field Technician',
            role: m.role || 'Certified Solar Tech',
            phone: m.phone || '+91 98765 43210',
            status: m.status === 'Active' ? 'Available' : (m.status || 'Available'),
            location: m.phone ? 'Dispatched / On Field' : 'Central Warehouse',
            task: m.role?.includes('Lead') ? 'Overseeing site compliance & safety' : 'Awaiting project dispatch assignment',
            color: roleColors[m.role] || 'text-blue-500 bg-blue-500/10 border-blue-500/20'
          }));

          setTeam(mapped);
          sessionStorage.setItem("apnasolar_field_team", JSON.stringify(mapped));
        } else {
          // Check session storage
          const saved = sessionStorage.getItem("apnasolar_field_team");
          if (saved && isMounted) {
            try { setTeam(JSON.parse(saved)); } catch {}
          }
        }
      } catch (err) {
        console.warn('Backend team fetch failed:', err);
        const saved = sessionStorage.getItem("apnasolar_field_team");
        if (saved && isMounted) {
          try { setTeam(JSON.parse(saved)); } catch {}
        }
      }

      // 2. Fetch projects from database for project assignment
      try {
        const dbProjects = await api.get<any[]>('/business/projects');
        if (isMounted && Array.isArray(dbProjects)) {
          setProjects(dbProjects);
          sessionStorage.setItem("apnasolar_projects", JSON.stringify(dbProjects));
        }
      } catch (err) {
        const savedProjects = sessionStorage.getItem("apnasolar_projects");
        if (savedProjects && isMounted) {
          try { setProjects(JSON.parse(savedProjects)); } catch {}
        }
      }
    }

    fetchTeamAndProjects();
    return () => { isMounted = false; };
  }, []);

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningTech) return;

    const project = projects.find(p => p.id === dispatchForm.projectId);
    const locationName = project ? project.name : dispatchForm.projectId;

    const updatedTeam = team.map(t => {
      if (t.id === assigningTech.id) {
        return { 
          ...t, 
          location: locationName,
          assignedProjectId: dispatchForm.projectId,
          task: dispatchForm.task, 
          status: dispatchForm.status 
        };
      }
      return t;
    });

    setTeam(updatedTeam);
    sessionStorage.setItem("apnasolar_field_team", JSON.stringify(updatedTeam));

    if (project) {
      const initials = assigningTech.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2);
      const updatedProjects = projects.map(p => {
        if (p.id === dispatchForm.projectId) {
          const currentTeam = p.team?.includes("UN") ? [] : (p.team || []);
          if (!currentTeam.includes(initials)) {
            return { 
              ...p, 
              team: [...currentTeam, initials], 
              assignedTechIds: [...(p.assignedTechIds || []), assigningTech.id] 
            };
          }
        }
        return p;
      });
      sessionStorage.setItem("apnasolar_projects", JSON.stringify(updatedProjects));
      setProjects(updatedProjects);
    }

    setAssigningTech(null);
  };

  const filteredTeam = team.filter(member => 
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    member.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-bold mb-3 border border-blue-200 dark:border-blue-800/50">
            <Sparkles className="w-3.5 h-3.5" /> Stage B Checkpoint: Field Audits
          </div>
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
            Field Operations
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
            Real-time technician tracking, mobile survey check-ins, and deployment scheduling.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-64 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search team..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 transition-all dark:text-white shadow-sm"
            />
          </div>
          <Link href="/business/field-team/new">
            <button className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all transform hover:scale-105 font-bold text-sm">
              <Plus className="w-4 h-4" />
              <span>Add Tech</span>
            </button>
          </Link>
        </div>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
        {[
          { title: "Total Technicians", value: team.length.toString(), icon: Users, color: "text-blue-500", bg: "bg-gradient-to-br from-blue-500/20 to-blue-500/5 dark:from-blue-500/20 dark:to-transparent" },
          { title: "Active on Site", value: team.filter(t => t.status === 'On Site Survey' || t.status === 'Inspecting').length.toString(), icon: Zap, color: "text-amber-500", bg: "bg-gradient-to-br from-amber-500/20 to-amber-500/5 dark:from-amber-500/20 dark:to-transparent" },
          { title: "Available Now", value: team.filter(t => t.status === 'Available').length.toString(), icon: CheckCircle2, color: "text-emerald-500", bg: "bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 dark:from-emerald-500/20 dark:to-transparent" },
          { title: "In Transit", value: team.filter(t => t.status === 'In Transit').length.toString(), icon: Clock, color: "text-purple-500", bg: "bg-gradient-to-br from-purple-500/20 to-purple-500/5 dark:from-purple-500/20 dark:to-transparent" },
        ].map((metric, i) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative p-6 rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden group"
          >
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${metric.bg}`} />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-4 md:gap-5">
              <div className={`w-12 h-12 md:w-14 md:h-14 rounded-[20px] flex items-center justify-center flex-shrink-0 ${metric.bg} ${metric.color} shadow-inner`}>
                <metric.icon className="w-6 h-6 md:w-7 md:h-7" />
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{metric.value}</p>
                <h3 className="text-slate-500 dark:text-slate-400 text-xs font-black uppercase tracking-widest mt-1">{metric.title}</h3>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Team Grid */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {filteredTeam.map((member, i) => (
          <motion.div 
            key={member.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 * i }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[28px] p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group relative overflow-hidden"
          >
            {/* Background Glow */}
            <div className={`absolute -top-16 -right-16 w-40 h-40 blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 ${member.color.split(' ')[1]}`}></div>

            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-700 shadow-sm">
                <HardHat className="w-6 h-6" />
              </div>
              <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border ${member.color} shadow-sm backdrop-blur-sm bg-white/50 dark:bg-black/50`}>
                {member.status}
              </span>
            </div>

            <div className="mb-5 relative z-10">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-xl tracking-tight">{member.name}</h3>
              <p className="text-xs text-[#1C64F2] dark:text-blue-400 font-bold mt-1">{member.role}</p>
            </div>

            <div className="space-y-3.5 mb-8 relative z-10">
              <div className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400 font-medium">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <span className="leading-tight">{member.location}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 font-medium">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{member.phone}</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 mt-4 shadow-inner">
                <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest mb-1.5">Current Task</span>
                <p className="text-sm text-slate-700 dark:text-slate-300 font-bold leading-snug">{member.task}</p>
              </div>
            </div>

            <div className="mt-auto relative z-10">
              <button 
                onClick={() => setAssigningTech(member)}
                className="w-full flex items-center justify-center gap-2 py-3.5 text-sm font-bold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-2xl transition-colors"
              >
                Assign Project <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Dispatch Modal Overlay */}
      <AnimatePresence>
        {assigningTech && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="p-6 md:p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Dispatch Technician</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Assigning new project to <strong className="text-slate-700 dark:text-slate-300">{assigningTech.name}</strong></p>
                  </div>
                  <button onClick={() => setAssigningTech(null)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleDispatch} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Project / Site Location</label>
                    <select 
                      required
                      value={dispatchForm.projectId}
                      onChange={(e) => setDispatchForm({...dispatchForm, projectId: e.target.value})}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-medium appearance-none"
                    >
                      <option value="" disabled>Select a Project</option>
                      {projects.map((p: any) => (
                        <option key={p.id} value={p.id}>{p.name} - {p.status}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Specific Task</label>
                    <input 
                      required
                      type="text"
                      value={dispatchForm.task}
                      onChange={(e) => setDispatchForm({...dispatchForm, task: e.target.value})}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Set Initial Status</label>
                    <select 
                      required
                      value={dispatchForm.status}
                      onChange={(e) => setDispatchForm({...dispatchForm, status: e.target.value})}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-medium appearance-none"
                    >
                      <option value="In Transit">In Transit</option>
                      <option value="On Site Survey">On Site Survey</option>
                      <option value="Inspecting">Inspecting</option>
                      <option value="Available">Available</option>
                    </select>
                  </div>

                  <div className="pt-4 flex gap-3">
                    <button type="button" onClick={() => setAssigningTech(null)} className="flex-1 px-6 py-3.5 rounded-full font-bold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors">
                      Cancel
                    </button>
                    <button type="submit" disabled={!dispatchForm.projectId} className="flex-1 px-6 py-3.5 rounded-full font-bold text-white bg-[#1C64F2] hover:bg-blue-700 shadow-lg shadow-blue-500/25 transition-all transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed">
                      Confirm Dispatch
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}