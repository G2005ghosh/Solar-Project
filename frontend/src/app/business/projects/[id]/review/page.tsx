"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertTriangle, ShieldAlert, ClipboardCheck } from "lucide-react";

export default function ReviewPage() {
  const [checklist, setChecklist] = useState([
    { id: 1, task: "Inverter securely mounted and grounded", passed: true, notes: "" },
    { id: 2, task: "All AC/DC disconnects properly labeled", passed: true, notes: "" },
    { id: 3, string: "String 1 voltage matches design specs (380V)", passed: false, notes: "Currently reading 340V. Need to check panel 6 connection." },
    { id: 4, task: "Roof penetrations sealed with approved flashing", passed: true, notes: "" },
    { id: 5, task: "Rapid shutdown initiator tested and functioning", passed: null, notes: "" },
  ]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4 max-w-4xl mx-auto">
      <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
        
        <div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ClipboardCheck className="w-6 h-6 text-indigo-500" /> Post-Install Quality Review
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Final QA checklist before scheduling the city inspection.</p>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400 text-xs font-bold uppercase">
              Action Required
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {checklist.map((item) => (
            <div key={item.id} className={`p-5 rounded-2xl border transition-colors ${
              item.passed === true ? 'bg-emerald-50/50 border-emerald-100 dark:bg-emerald-500/5 dark:border-emerald-500/20' :
              item.passed === false ? 'bg-red-50/50 border-red-100 dark:bg-red-500/5 dark:border-red-500/20' :
              'bg-slate-50 border-slate-200 dark:bg-slate-800/50 dark:border-slate-700'
            }`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className={`font-semibold ${item.passed === true ? 'text-emerald-900 dark:text-emerald-100' : item.passed === false ? 'text-red-900 dark:text-red-100' : 'text-slate-700 dark:text-slate-300'}`}>
                    {item.task || item.string}
                  </p>
                  {item.notes && (
                    <div className="mt-2 text-sm text-red-600 dark:text-red-400 font-medium flex items-start gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> {item.notes}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${item.passed === true ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' : 'bg-white dark:bg-slate-800 text-slate-300 dark:text-slate-600 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:text-emerald-500'}`}>
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                  <button className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${item.passed === false ? 'bg-red-500 text-white shadow-md shadow-red-500/20' : 'bg-white dark:bg-slate-800 text-slate-300 dark:text-slate-600 border border-slate-200 dark:border-slate-700 hover:border-red-500 hover:text-red-500'}`}>
                    <ShieldAlert className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
