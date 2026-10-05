"use client";

import React from "react";
import { Landmark, FileText, Zap, ArrowRight, Clock, CheckCircle2 } from "lucide-react";

export default function SubsidyPage() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Net Metering Application */}
        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
              <Zap className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Utility Net-Metering</h3>
              <p className="text-sm text-slate-500 font-medium">Austin Energy Interconnection</p>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-600 dark:text-slate-400 font-medium text-sm">Application Status</span>
              <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 text-xs font-bold flex items-center gap-1.5">
                <Clock className="w-3 h-3" /> Under Review
              </span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-600 dark:text-slate-400 font-medium text-sm">Submission Date</span>
              <span className="text-slate-900 dark:text-white font-bold text-sm">Oct 18, 2026</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400 font-medium text-sm">Reference ID</span>
              <span className="text-slate-900 dark:text-white font-mono font-bold text-sm">AE-NEM-88219</span>
            </div>
          </div>

          <button className="mt-auto w-full py-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2">
            View Portal <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* State Rebate */}
        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
              <Landmark className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">State Solar Rebate</h3>
              <p className="text-sm text-slate-500 font-medium">Texas Solar Incentive Program</p>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-600 dark:text-slate-400 font-medium text-sm">Application Status</span>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3 h-3" /> Approved
              </span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-600 dark:text-slate-400 font-medium text-sm">Rebate Amount</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold text-lg">$2,000.00</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400 font-medium text-sm">Fund Disbursal</span>
              <span className="text-slate-900 dark:text-white font-bold text-sm">Pending PTO</span>
            </div>
          </div>

          <button className="mt-auto w-full py-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2">
            Download Certificate <FileText className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
