"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Download, PieChart, BarChart3, TrendingUp, IndianRupee } from "lucide-react";
import Link from "next/link";

export default function ReportsPage() {
  return (
    <div className="p-6 lg:p-8 font-sans max-w-[1400px] mx-auto min-h-screen space-y-6">
      
      {/* Back Navigation */}
      <Link 
        href="/business/finance-accounts" 
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#1C64F2] transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Finance
      </Link>

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div>
          <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-2">ANALYTICS</div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">Financial Reports</h1>
          <p className="text-slate-500 text-sm max-w-xl">Generate P&L statements, balance sheets, and cash flow reports automatically.</p>
        </div>
        <button className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-lg transition-all">
          <Download className="w-5 h-5" /> Export All (PDF)
        </button>
      </motion.div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Profit and Loss */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 p-8 shadow-sm hover:shadow-md transition-all cursor-pointer group">
          <div className="w-14 h-14 bg-blue-50 text-[#1C64F2] rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <PieChart className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Profit & Loss</h2>
          <p className="text-sm text-slate-500 mb-6 line-clamp-2">Income vs expenses over a period. See exactly how much profit you're making.</p>
          <button className="text-[#1C64F2] font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
            View Statement <ChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        </motion.div>

        {/* Cash Flow */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 p-8 shadow-sm hover:shadow-md transition-all cursor-pointer group">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <TrendingUp className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Cash Flow</h2>
          <p className="text-sm text-slate-500 mb-6 line-clamp-2">Track the exact movement of cash into and out of your solar business.</p>
          <button className="text-[#1C64F2] font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
            View Statement <ChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        </motion.div>

        {/* Balance Sheet */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 p-8 shadow-sm hover:shadow-md transition-all cursor-pointer group">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <BarChart3 className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Balance Sheet</h2>
          <p className="text-sm text-slate-500 mb-6 line-clamp-2">Your assets, liabilities, and equity at a specific point in time.</p>
          <button className="text-[#1C64F2] font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
            View Statement <ChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        </motion.div>

      </div>
    </div>
  );
}