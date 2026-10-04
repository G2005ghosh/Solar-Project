"use client";

import React from "react";
import { motion } from "framer-motion";
import { Calculator, FileSpreadsheet, Ruler, Sun, Zap, Sparkles, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

const TOOLS = [
  { 
    name: "Solar Calculator", 
    icon: Calculator, 
    desc: "Estimate production & calculate detailed ROI projections.",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    glow: "group-hover:shadow-blue-500/20",
    gradient: "from-blue-500/20 to-transparent",
    href: "#"
  },
  { 
    name: "Wire Sizing", 
    icon: Ruler, 
    desc: "Calculate precise voltage drops and AWG requirements.",
    color: "text-indigo-500",
    bg: "bg-indigo-500/10",
    glow: "group-hover:shadow-indigo-500/20",
    gradient: "from-indigo-500/20 to-transparent",
    href: "#"
  },
  { 
    name: "Shading Analysis", 
    icon: Sun, 
    desc: "Evaluate 3D roof shading and annual irradiance losses.",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    glow: "group-hover:shadow-amber-500/20",
    gradient: "from-amber-500/20 to-transparent",
    href: "#"
  },
  { 
    name: "Battery Sizing", 
    icon: Zap, 
    desc: "Determine exact kWh storage needs for off-grid loads.",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    glow: "group-hover:shadow-emerald-500/20",
    gradient: "from-emerald-500/20 to-transparent",
    href: "#"
  },
  { 
    name: "Export to CSV", 
    icon: FileSpreadsheet, 
    desc: "Download bulk project data and operational metrics.",
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    glow: "group-hover:shadow-purple-500/20",
    gradient: "from-purple-500/20 to-transparent",
    href: "#"
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function AllToolsPage() {
  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-10 font-sans pb-24">
      
      {/* Header section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto mb-10"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-bold mb-4 border border-blue-200 dark:border-blue-800/50">
          <Sparkles className="w-3.5 h-3.5" /> Solar Utilities Suite
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 tracking-tight">
          All Tools
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base mt-3 max-w-2xl leading-relaxed">
          Quick access to essential solar calculators, sizing utilities, and engineering analysis tools for your field and design teams.
        </p>
      </motion.div>

      {/* Tools Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {TOOLS.map((tool, i) => (
          <Link href={tool.href} key={i}>
            <motion.div 
              variants={cardVariants}
              className={`group relative bg-white dark:bg-slate-900 rounded-[28px] p-7 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 overflow-hidden cursor-pointer ${tool.glow}`}
            >
              {/* Subtle background glow on hover */}
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br ${tool.gradient} transition-opacity duration-500 pointer-events-none`} />

              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-start justify-between mb-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${tool.bg} ${tool.color} shadow-inner group-hover:scale-110 transition-transform duration-300`}>
                    <tool.icon className="w-7 h-7" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-slate-900 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2 group-hover:text-[#1C64F2] transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                    {tool.desc}
                  </p>
                </div>
              </div>
            </motion.div>
          </Link>
        ))}
      </motion.div>

    </div>
  );
}
