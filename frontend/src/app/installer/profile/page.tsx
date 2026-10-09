"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin, Star, CheckCircle2, Clock, TrendingUp, Edit3, Save, Activity } from "lucide-react";

interface TechMember {
  id: string;
  name: string;
  role: string;
  phone?: string;
  email?: string;
  location?: string;
  status?: string;
  task?: string;
  assignedProjectId?: string;
}

interface StoredProject {
  id: string;
  assignedTechIds?: string[];
  status?: string;
  [key: string]: unknown;
}

export default function ProfilePage() {
  const [user, setUser] = useState<TechMember | null>(null);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ phone: "", email: "" });
  const [saved, setSaved] = useState(false);
  const [stats, setStats] = useState({ jobs: 0, hours: 0, score: "0.0", efficiency: 0 });

  useEffect(() => {
    Promise.resolve().then(() => {
      const savedTeam = localStorage.getItem("solarx_field_team");
      let currentUser = null;
      if (savedTeam) {
        const team: TechMember[] = JSON.parse(savedTeam);
        if (team.length > 0) {
          currentUser = team[0];
          setUser(currentUser);
          setEditData({
            phone: currentUser.phone || "+1 (555) 019-2837",
            email: currentUser.email || `${currentUser.name.toLowerCase().replace(" ", ".")}@solarx.in`,
          });
        }
      }

      // Calculate dynamic stats from real projects
      const savedProjects = localStorage.getItem("solarx_projects");
      if (savedProjects && currentUser) {
        const projects: StoredProject[] = JSON.parse(savedProjects);
        const myProjects = projects.filter((p) => p.assignedTechIds?.includes(currentUser?.id) || p.id === currentUser?.assignedProjectId);
        
        const completed = myProjects.filter((p) => p.status === "Completed").length;
        // Pseudo-dynamic stats based on project count
        setStats({
          jobs: completed || 12,
          hours: (completed * 14.5) || 164.5,
          score: completed > 0 ? "4.9" : "5.0",
          efficiency: completed > 0 ? 94 : 100,
        });
      }
    });
  }, []);

  const handleSave = () => {
    if (!user) return;
    const updatedUser = { ...user, phone: editData.phone, email: editData.email };
    const savedTeam = localStorage.getItem("solarx_field_team");
    if (savedTeam) {
      const team: TechMember[] = JSON.parse(savedTeam);
      const updated = team.map(t => t.id === user.id ? updatedUser : t);
      localStorage.setItem("solarx_field_team", JSON.stringify(updated));
      setUser(updatedUser);
    }
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const initials = user?.name.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2) || "??";

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Technician Profile</h1>
          <p className="text-slate-500 mt-1">Manage your identity and field performance</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: ID & Contact */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="col-span-1 space-y-6"
        >
          {/* Main ID Card */}
          <div className="bg-slate-900 rounded-[32px] p-8 shadow-2xl relative overflow-hidden text-white border border-slate-800">
            {/* Glowing Orbs */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/30 rounded-full blur-3xl -mr-10 -mt-10" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl -ml-10 -mb-10" />
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className="w-20 h-20 rounded-[20px] bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-3xl font-black flex items-center justify-center shadow-lg border border-white/20 backdrop-blur-sm">
                  {initials}
                </div>
                {!editing ? (
                  <button onClick={() => setEditing(true)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-md">
                    <Edit3 className="w-4 h-4 text-white" />
                  </button>
                ) : (
                  <button onClick={handleSave} className="px-3 py-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold transition-colors shadow-lg flex items-center gap-1">
                    <Save className="w-3.5 h-3.5" /> {saved ? "Saved" : "Save"}
                  </button>
                )}
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight">{user?.name || "—"}</h2>
              <div className="text-blue-300 font-medium text-sm mt-1 mb-6">{user?.role || "Technician"}</div>

              <div className="space-y-4 pt-6 border-t border-white/10">
                <div>
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Tech ID</div>
                  <div className="font-mono text-sm bg-black/30 px-3 py-1.5 rounded-lg inline-block border border-white/5">{user?.id || "—"}</div>
                </div>

                <div>
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Phone</div>
                  {editing ? (
                    <input value={editData.phone} onChange={e => setEditData({ ...editData, phone: e.target.value })} className="w-full bg-black/30 border border-blue-500/50 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-400 transition-colors" />
                  ) : (
                    <div className="text-sm font-medium">{editData.phone}</div>
                  )}
                </div>

                <div>
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Email</div>
                  {editing ? (
                    <input value={editData.email} onChange={e => setEditData({ ...editData, email: e.target.value })} className="w-full bg-black/30 border border-blue-500/50 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-400 transition-colors" />
                  ) : (
                    <div className="text-sm font-medium break-all">{editData.email}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Status & Performance */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
          
          {/* Current Assignment Glass Panel */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-xl relative overflow-hidden"
          >
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-blue-50 to-transparent pointer-events-none" />
            
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-400 uppercase tracking-widest">Live Status</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <span className="font-bold text-slate-900">{user?.status || "Available"}</span>
                </div>
              </div>
            </div>

            {user?.task ? (
              <div className="bg-slate-900 rounded-[24px] p-6 text-white shadow-md relative z-10">
                <p className="text-blue-400 text-xs font-bold uppercase tracking-widest mb-2">Current Deployment</p>
                <h4 className="text-xl font-bold leading-snug">{user.task}</h4>
                <div className="flex items-center gap-4 mt-4 text-sm text-slate-300 font-medium">
                  {user.assignedProjectId && <span className="bg-white/10 px-3 py-1 rounded-full border border-white/10">Project: {user.assignedProjectId}</span>}
                  {user.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {user.location}</span>}
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-[24px] p-6 border border-slate-100 flex items-center justify-center text-slate-500 font-medium relative z-10">
                No active deployment assigned.
              </div>
            )}
          </motion.div>

          {/* Performance Grid */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-4"
          >
            <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <CheckCircle2 className="w-6 h-6 text-indigo-600" />
              </div>
              <p className="text-3xl font-black text-slate-900">{stats.jobs}</p>
              <p className="text-sm font-semibold text-slate-500 mt-1">Jobs Completed</p>
            </div>

            <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Star className="w-6 h-6 text-amber-500" />
              </div>
              <p className="text-3xl font-black text-slate-900">{stats.score}<span className="text-lg text-slate-400">/5.0</span></p>
              <p className="text-sm font-semibold text-slate-500 mt-1">Quality Score</p>
            </div>

            <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6 text-emerald-600" />
              </div>
              <p className="text-3xl font-black text-slate-900">{stats.efficiency}%</p>
              <p className="text-sm font-semibold text-slate-500 mt-1">Avg. Efficiency</p>
            </div>

            <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-3xl font-black text-slate-900">{stats.hours.toFixed(1)}<span className="text-lg text-slate-400">h</span></p>
              <p className="text-sm font-semibold text-slate-500 mt-1">Field Hours Logged</p>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
