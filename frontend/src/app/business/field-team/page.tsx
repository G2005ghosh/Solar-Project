"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  Users, MapPin, Phone, CheckCircle2, Clock, 
  HardHat, Plus, Search, Sparkles, ArrowRight,
  BatteryCharging, Wrench, ShieldCheck, Zap
} from "lucide-react";

const DUMMY_TEAM = [
  { id: "TM-01", name: "Rajesh Kumar", role: "Certified Surveyor Lead", phone: "+91 98221 00991", status: "On Site Survey", location: "Sector 8 (John Doe Site)", task: "Rooftop boundary and tilt verification", color: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
  { id: "TM-02", name: "Aakash Verma", role: "Master Solar Electrician", phone: "+91 98771 44552", status: "In Transit", location: "Apex Agro Mill (Phase 2)", task: "Inverter bi-directional sync testing", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
  { id: "TM-03", name: "Sunil Rawat", role: "Structure Specialist", phone: "+91 99112 88334", status: "Available", location: "Central Warehouse (Noida)", task: "Awaiting next deployment dispatch", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
  { id: "TM-04", name: "Priya Sharma", role: "Grid Integration Engineer", phone: "+91 98443 11223", status: "Inspecting", location: "TechCorp HQ (Austin)", task: "Final DISCOM meter checking", color: "text-purple-500 bg-purple-500/10 border-purple-500/20" },
];

const METRICS = [
  { title: "Total Technicians", value: "24", icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
  { title: "Active on Site", value: "14", icon: Zap, color: "text-amber-500", bg: "bg-amber-500/10" },
  { title: "Available Now", value: "8", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { title: "In Transit", value: "2", icon: Clock, color: "text-purple-500", bg: "bg-purple-500/10" },
];

export default function FieldTeamPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTeam = DUMMY_TEAM.filter(member => 
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    member.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      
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
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:text-white"
            />
          </div>
          <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all font-semibold">
            <Plus className="w-4 h-4" />
            <span>Add Tech</span>
          </button>
        </div>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
        {METRICS.map((metric, i) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${metric.bg} ${metric.color}`}>
              <metric.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">{metric.value}</p>
              <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">{metric.title}</h3>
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
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all flex flex-col group relative overflow-hidden"
          >
            {/* Background Glow */}
            <div className={`absolute -top-12 -right-12 w-32 h-32 blur-3xl opacity-20 group-hover:opacity-40 transition-opacity ${member.color.split(' ')[1]}`}></div>

            <div className="flex justify-between items-start mb-5 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
                <HardHat className="w-6 h-6" />
              </div>
              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${member.color}`}>
                {member.status}
              </span>
            </div>

            <div className="mb-4 relative z-10">
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">{member.name}</h3>
              <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold mt-0.5">{member.role}</p>
            </div>

            <div className="space-y-3 mb-6 relative z-10">
              <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-400">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <span className="leading-tight">{member.location}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-400">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{member.phone}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 mt-2">
                <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">Current Task</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">{member.task}</p>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 relative z-10">
              <button className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors">
                Assign Project <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </motion.div>

    </div>
  );
}
