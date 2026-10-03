"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Plus, Receipt, Search, Clock, PieChart, IndianRupee } from "lucide-react";
import Link from "next/link";

export default function ExpensesPage() {
  const expenses = [
    { id: "EXP-890", vendor: "SolarPanels India Ltd.", category: "Materials", date: "Oct 01, 2026", amount: "₹8,50,000", status: "Approved" },
    { id: "EXP-889", vendor: "FastTrack Transports", category: "Logistics", date: "Sep 29, 2026", amount: "₹45,000", status: "Pending" },
    { id: "EXP-888", vendor: "AutoCAD Subscription", category: "Software", date: "Sep 28, 2026", amount: "₹12,500", status: "Approved" },
  ];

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

      {/* Header Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div>
          <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-2">
            EXPENSE MANAGEMENT
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
            Expenses
          </h1>
          <p className="text-slate-500 text-sm md:text-base max-w-xl leading-relaxed">
            Track material costs, operational expenses, and vendor payouts.
          </p>
        </div>
        <button className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105 active:scale-95">
          <Plus className="w-5 h-5" /> Log Expense
        </button>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Expenses */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-500 mb-1">Total Expenses (Month)</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">₹9,07,500</div>
          </div>
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-xl flex items-center justify-center">
            <IndianRupee className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Pending Approvals */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-500 mb-1">Pending Approvals</div>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-500">₹45,000</div>
          </div>
          <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Largest Category */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-500 mb-1">Largest Category</div>
            <div className="text-2xl font-bold text-[#1C64F2]">Materials</div>
          </div>
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-xl flex items-center justify-center">
            <PieChart className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      {/* Table Area */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        
        {/* Table Header/Search */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search expenses..." 
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 font-medium text-slate-900 dark:text-white placeholder:text-slate-400" 
            />
          </div>
        </div>
        
        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/30 text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Expense ID</th>
                <th className="px-6 py-4">Vendor / Payee</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-slate-400" /> {exp.id}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">{exp.vendor}</td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">{exp.category}</td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">{exp.date}</td>
                  <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white">{exp.amount}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 text-xs font-bold rounded-full ${
                      exp.status === 'Approved' 
                        ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' 
                        : 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                    }`}>
                      {exp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}