"use client";

import React from "react";
import { Camera, Sun, Info, CheckCircle2 } from "lucide-react";

export default function SurveyPage() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Site Survey Photos</h3>
            <button className="flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline">
              <Camera className="w-4 h-4" /> Add Photos
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-700">
              <Sun className="w-8 h-8 mb-2 opacity-50" />
              <span className="text-sm font-semibold">South Roof View</span>
            </div>
            <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-700">
              <Info className="w-8 h-8 mb-2 opacity-50" />
              <span className="text-sm font-semibold">Main Breaker Panel</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Survey Notes</h3>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold mb-1">
                <CheckCircle2 className="w-4 h-4" /> Roof Condition
              </div>
              <p className="text-sm text-emerald-600/80 dark:text-emerald-300/80">Excellent. Asphalt shingles &lt; 5 years old. No soft spots detected.</p>
            </div>
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-bold mb-1">
                <Info className="w-4 h-4" /> Electrical Panel
              </div>
              <p className="text-sm text-blue-600/80 dark:text-blue-300/80">200A Main Service. Requires a 40A backfeed breaker. Enough physical space available.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
