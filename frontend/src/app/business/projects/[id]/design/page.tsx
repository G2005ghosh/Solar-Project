"use client";

import React from "react";
import { motion } from "framer-motion";
import { PenTool, CheckCircle2, FileImage, Download, ThumbsUp, MessageSquare } from "lucide-react";

export default function DesignPage() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">System Design & Engineering</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review the rooftop CAD layout and electrical stringing diagrams.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            Request Revision
          </button>
          <button className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2">
            <ThumbsUp className="w-4 h-4" /> Approve Design
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[32px] p-2 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-[24px] flex flex-col items-center justify-center text-slate-400 relative overflow-hidden border border-slate-100 dark:border-slate-800">
              {/* Placeholder for actual CAD drawing */}
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500 to-transparent"></div>
              <PenTool className="w-10 h-10 mb-3 opacity-50" />
              <span className="font-semibold text-slate-500">Rooftop_Layout_v2.dwg</span>
              <button className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors">
                <FileImage className="w-4 h-4" /> View Full Screen
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Design Specs</h4>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm text-slate-500">Total Panels</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">24</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm text-slate-500">Azimuth</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">185° South</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm text-slate-500">Est. Production</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">12,400 kWh/yr</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-sm text-slate-500">Offset</span>
                <span className="text-sm font-bold text-emerald-600">105%</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Engineer Notes</h4>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border border-slate-100 dark:border-slate-700">
              "We had to move string 2 slightly west to avoid the plumbing vent shown in the survey photos. Everything else fits perfectly on the south-facing planes."
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
