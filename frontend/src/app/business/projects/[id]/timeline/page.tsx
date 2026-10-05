"use client";

import React from "react";
import { CheckCircle2, Clock, Circle, FileSignature, HardHat, FileCheck } from "lucide-react";

export default function TimelinePage() {
  const steps = [
    { id: 1, title: "Contract Signed", date: "Oct 12, 2026", status: "completed", desc: "Customer approved the proposal and signed the agreement.", icon: FileSignature },
    { id: 2, title: "Site Survey", date: "Oct 14, 2026", status: "completed", desc: "Technician completed physical inspection and uploaded photos.", icon: CheckCircle2 },
    { id: 3, title: "System Design", date: "Oct 16, 2026", status: "completed", desc: "Engineers finalized CAD layout and electrical diagrams.", icon: CheckCircle2 },
    { id: 4, title: "Permitting", date: "Oct 20, 2026", status: "current", desc: "Submitted to City of Austin. Awaiting approval.", icon: Clock },
    { id: 5, title: "Installation", date: "Pending", status: "upcoming", desc: "Physical installation of racking, panels, and inverters.", icon: HardHat },
    { id: 6, title: "Final Inspection & PTO", date: "Pending", status: "upcoming", desc: "City inspection and Permission to Operate from Utility.", icon: FileCheck },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4 max-w-4xl mx-auto">
      <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-10 shadow-sm border border-slate-200 dark:border-slate-800">
        
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-8">Project Timeline</h3>

        <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-6 space-y-10 pb-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="relative pl-10">
                {/* Milestone Node */}
                <div className={`absolute -left-[17px] top-0 w-8 h-8 rounded-full border-4 border-white dark:border-slate-900 flex items-center justify-center ${
                  step.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600' :
                  step.status === 'current' ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 animate-pulse' :
                  'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                
                {/* Content */}
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                    <h4 className={`text-lg font-bold ${
                      step.status === 'completed' ? 'text-slate-900 dark:text-white' :
                      step.status === 'current' ? 'text-blue-600 dark:text-blue-400' :
                      'text-slate-500 dark:text-slate-400'
                    }`}>
                      {step.title}
                    </h4>
                    <span className="text-sm font-semibold text-slate-400">{step.date}</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{step.desc}</p>
                  
                  {step.status === 'current' && (
                    <div className="mt-4 p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
                      <p className="text-sm text-blue-700 dark:text-blue-400 font-medium">Currently blocked by City Planning Office review. Expected resolution by Friday.</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
