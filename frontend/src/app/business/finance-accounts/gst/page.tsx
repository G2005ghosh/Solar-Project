"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Download, FileBarChart, ArrowUpRight, ArrowDownRight, IndianRupee } from "lucide-react";
import Link from "next/link";

export default function GSTPage() {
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
          <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-2">TAX & COMPLIANCE</div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">GST Filing & Reports</h1>
          <p className="text-slate-500 text-sm max-w-xl">Track your Input Tax Credit (ITC), Output GST liability, and easily generate reports for your CA.</p>
        </div>
        <button className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all">
          <Download className="w-5 h-5" /> Download GSTR-3B
        </button>
      </motion.div>

      {/* Tax Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-semibold text-slate-500">Output Tax (Sales)</span>
            <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center"><ArrowUpRight className="w-5 h-5" /></div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">₹1,45,200</div>
          <div className="text-sm font-medium text-rose-600 bg-rose-50 inline-block px-3 py-1 rounded-full">Liability</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-semibold text-slate-500">Input Tax Credit (Purchases)</span>
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center"><ArrowDownRight className="w-5 h-5" /></div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">₹85,000</div>
          <div className="text-sm font-medium text-emerald-600 bg-emerald-50 inline-block px-3 py-1 rounded-full">Credit Available</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-[#1C64F2] rounded-[24px] p-6 shadow-lg shadow-blue-500/20 text-white">
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-semibold text-blue-100">Net GST Payable</span>
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center"><IndianRupee className="w-5 h-5" /></div>
          </div>
          <div className="text-3xl font-extrabold mb-2">₹60,200</div>
          <div className="text-sm font-medium text-blue-100 bg-blue-800/30 inline-block px-3 py-1 rounded-full">For Oct 2026</div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 p-12 shadow-sm text-center">
        <FileBarChart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Detailed GSTR-1 & GSTR-2A Matching</h2>
        <p className="text-slate-500 max-w-md mx-auto mb-6">Upload your CA's portal data to automatically match invoices and claim maximum Input Tax Credit.</p>
        <button className="px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors">
          Upload JSON
        </button>
      </motion.div>

    </div>
  );
}