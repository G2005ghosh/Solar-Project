"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Phone, Mail, MapPin, Shield, Star, CheckCircle2, Wrench, Clock, TrendingUp, Edit3, Save, X } from "lucide-react";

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

export default function ProfilePage() {
  const [user, setUser] = useState<TechMember | null>(null);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ phone: "", email: "" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.resolve().then(() => {
      const savedTeam = localStorage.getItem("solarx_field_team");
      if (savedTeam) {
        const team: TechMember[] = JSON.parse(savedTeam);
        if (team.length > 0) {
          setUser(team[0]);
          setEditData({
            phone: team[0].phone || "+91 98765 43210",
            email: team[0].email || `${team[0].name.toLowerCase().replace(" ", ".")}@solarx.in`,
          });
        }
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

  const stats = [
    { label: "Jobs Completed", value: "12", icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Hours Logged", value: "42.5h", icon: Clock, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Quality Score", value: "4.9/5", icon: Star, color: "text-amber-500", bg: "bg-amber-50" },
    { label: "Efficiency", value: "94%", icon: TrendingUp, color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  return (
    <div className="max-w-2xl mx-auto pb-24 space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">My Profile</h1>
        <p className="text-slate-500 mt-1">Your technician details and performance record.</p>
      </motion.div>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden"
      >
        {/* Banner */}
        <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-600 relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
        </div>

        {/* Avatar + Name */}
        <div className="px-8 pb-8">
          <div className="flex items-end justify-between -mt-10 mb-6">
            <div className="w-20 h-20 rounded-2xl bg-blue-600 text-white text-2xl font-black flex items-center justify-center border-4 border-white shadow-lg">
              {initials}
            </div>
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors"
              >
                <Edit3 className="w-4 h-4" /> Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-sm transition-colors">
                  <X className="w-4 h-4" /> Cancel
                </button>
                <button onClick={handleSave} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors">
                  <Save className="w-4 h-4" /> {saved ? "Saved!" : "Save"}
                </button>
              </div>
            )}
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900">{user?.name || "—"}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5" /> {user?.role || "Technician"}
            </span>
            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${user?.status === "On Site" ? "bg-emerald-50 text-emerald-600" : user?.status === "In Transit" ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-500"}`}>
              {user?.status || "Available"}
            </span>
          </div>

          {/* Contact Details */}
          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <div className="w-8 h-8 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4 text-slate-500" />
              </div>
              <span className="font-medium">ID:</span>
              <span className="text-slate-500 font-mono">{user?.id || "—"}</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <div className="w-8 h-8 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-slate-500" />
              </div>
              {editing ? (
                <input
                  value={editData.phone}
                  onChange={e => setEditData({ ...editData, phone: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-xl border-2 border-blue-300 focus:border-blue-500 outline-none text-sm font-medium text-slate-800"
                />
              ) : (
                <span className="text-slate-700 font-medium">{editData.phone}</span>
              )}
            </div>

            <div className="flex items-center gap-3 text-sm">
              <div className="w-8 h-8 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-slate-500" />
              </div>
              {editing ? (
                <input
                  value={editData.email}
                  onChange={e => setEditData({ ...editData, email: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-xl border-2 border-blue-300 focus:border-blue-500 outline-none text-sm font-medium text-slate-800"
                />
              ) : (
                <span className="text-slate-700 font-medium">{editData.email}</span>
              )}
            </div>

            {user?.location && (
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <div className="w-8 h-8 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-slate-500" />
                </div>
                <span className="text-slate-700 font-medium">{user.location}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Current Assignment */}
      {user?.task && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-blue-600 text-white rounded-[28px] p-6 shadow-md relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
          <p className="text-blue-200 text-xs font-bold uppercase tracking-widest mb-1">Current Task</p>
          <p className="text-lg font-bold">{user.task}</p>
          {user.assignedProjectId && (
            <p className="text-blue-200 text-sm mt-1">Project ID: {user.assignedProjectId}</p>
          )}
        </motion.div>
      )}

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="grid grid-cols-2 gap-4"
      >
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${bg}`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{value}</p>
              <p className="text-xs text-slate-500 font-medium">{label}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
