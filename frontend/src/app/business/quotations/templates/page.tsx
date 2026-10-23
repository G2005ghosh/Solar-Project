"use client";

import React from "react";
import { motion } from "framer-motion";
import { X, Plus, FileText } from "lucide-react";
import Link from "next/link";

export default function QuotationTemplatesPage() {
  const templates = [
    {
      id: 1,
      name: "Complete Solar Package • 540-550W",
      version: "ApnaSolar baseline • v1 • frozen when used",
      program: "All programs",
      rules: 1,
      proposalOption: "turnkey",
      status: "Active"
    },
    {
      id: 2,
      name: "Complete Solar Package • Emmvee 580W",
      version: "ApnaSolar baseline • v1 • frozen when used",
      program: "All programs",
      rules: 1,
      proposalOption: "DCR",
      status: "Active"
    },
    {
      id: 3,
      name: "ApnaSolar reviewed 3 kW rooftop baseline",
      version: "ApnaSolar baseline • v1 • frozen when used",
      program: "All programs",
      rules: 9,
      proposalOption: "reviewed platform baseline",
      status: "Active"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans flex items-center justify-center">
      
      {/* Main Focused Container (Modal-like Page) */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="w-full max-w-[1400px] bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col h-[85vh]"
      >
        
        {/* Header Section */}
        <div className="p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-start justify-between gap-6 shrink-0 bg-white dark:bg-slate-900 z-10 relative">
          <div>
            <div className="text-[11px] font-extrabold tracking-widest text-[#1C64F2] uppercase mb-2">
              REUSABLE COMMERCIAL SOURCE
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">
              Commercial templates
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-3xl leading-relaxed font-medium">
              Copy or create → edit details → save draft → publish for quotations. Published copies stay unchanged; New revision lets you update them safely.
            </p>
          </div>
          
          <div className="flex items-center gap-3 shrink-0 mt-4 md:mt-0">
            <button className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm transition-colors">
              <Plus className="w-4 h-4" /> New template
            </button>
            <Link href="/business/quotations">
              <button className="flex items-center gap-2 px-6 py-2.5 rounded-full hover:bg-rose-50 dark:hover:bg-rose-900/20 text-slate-500 hover:text-rose-600 font-bold text-sm transition-colors">
                Close <X className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </div>

        {/* Scrollable Table Area */}
        <div className="flex-1 overflow-auto p-6 md:p-8 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              
              <thead className="bg-slate-50 dark:bg-slate-800/40 sticky top-0 z-10">
                <tr className="text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
                  <th className="px-8 py-5">TEMPLATE / VERSION</th>
                  <th className="px-6 py-5">PROGRAM</th>
                  <th className="px-6 py-5">RULES</th>
                  <th className="px-6 py-5">PROPOSAL OPTION</th>
                  <th className="px-6 py-5">STATUS</th>
                  <th className="px-8 py-5 text-right">ACTION</th>
                </tr>
              </thead>
              
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {templates.map((tpl) => (
                  <tr key={tpl.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 mt-1 shrink-0 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-xl flex items-center justify-center">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-extrabold text-slate-900 dark:text-white text-base mb-1.5">{tpl.name}</div>
                          <div className="text-sm font-medium text-slate-500 dark:text-slate-400">{tpl.version}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6 text-sm font-bold text-slate-700 dark:text-slate-300">
                      {tpl.program}
                    </td>
                    <td className="px-6 py-6 text-sm font-bold text-slate-700 dark:text-slate-300">
                      {tpl.rules}
                    </td>
                    <td className="px-6 py-6 text-sm font-bold text-slate-700 dark:text-slate-300">
                      {tpl.proposalOption}
                    </td>
                    <td className="px-6 py-6">
                      <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-900/30 text-[#1C64F2] dark:text-blue-400 shadow-sm border border-blue-100 dark:border-blue-800">
                        {tpl.status}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col items-end gap-3">
                        <button className="text-sm font-bold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
                          Set as default
                        </button>
                        <button className="px-6 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all transform hover:scale-105 active:scale-95 whitespace-nowrap">
                          Use as organization template
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              
            </table>
          </div>
        </div>
        
      </motion.div>
    </div>
  );
}