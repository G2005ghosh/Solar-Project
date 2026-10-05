"use client";

import React from "react";
import { DollarSign, FileText, Send, PieChart, TrendingUp } from "lucide-react";

export default function QuotePage() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Financial Quote & Proposal</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review the customer pricing, tax credits, and estimated ROI.</p>
        </div>
        <button className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold shadow-lg transition-all flex items-center gap-2 hover:bg-slate-800 dark:hover:bg-slate-100">
          <Send className="w-4 h-4" /> Send to Customer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Cost Breakdown */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <h4 className="font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-blue-600" /> System Pricing
          </h4>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
              <span className="font-medium text-slate-700 dark:text-slate-300">Gross System Cost</span>
              <span className="font-bold text-slate-900 dark:text-white text-lg">$28,500.00</span>
            </div>
            
            <div className="flex justify-between items-center p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
              <span className="font-medium flex items-center gap-2">Federal ITC (30%)</span>
              <span className="font-bold text-lg">-$8,550.00</span>
            </div>

            <div className="flex justify-between items-center p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
              <span className="font-medium flex items-center gap-2">State Rebate</span>
              <span className="font-bold text-lg">-$2,000.00</span>
            </div>

            <div className="flex justify-between items-center p-6 rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-500/20 mt-4">
              <span className="font-bold text-lg">Net System Cost</span>
              <span className="font-bold text-3xl">$17,950.00</span>
            </div>
          </div>
        </div>

        {/* ROI Stats */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" /> ROI Metrics
            </h4>
            
            <div className="space-y-5">
              <div>
                <p className="text-sm text-slate-500 mb-1">Estimated Payback Period</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">6.2 Years</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">First Year Savings</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">$1,850</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">25-Year Savings</p>
                <p className="text-2xl font-bold text-emerald-600">$54,200</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
