"use client";

import React, { useState } from "react";
import { PenTool, CheckCircle2, FileImage, ThumbsUp, X, Loader2, MessageSquareWarning } from "lucide-react";

export default function DesignPage() {
  const [isApproved, setIsApproved] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleApprove = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsApproved(true);
    }, 1000);
  };

  const handleRevision = () => {
    const notes = prompt("Enter revision notes for the engineering team:");
    if (notes) {
      alert("Revision request successfully sent to engineering!");
    }
  };

  return (
    <>
      {/* Fullscreen Modal Overlay */}
      {isFullscreen && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-4">
          <button 
            onClick={() => setIsFullscreen(false)}
            className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="w-full max-w-5xl aspect-video bg-slate-900 border border-slate-700 rounded-3xl flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500 to-transparent"></div>
            <PenTool className="w-20 h-20 text-blue-500/50 mb-4" />
            <p className="text-white font-bold text-xl relative z-10">Rooftop_Layout_v2.dwg</p>
            <p className="text-slate-400 text-sm relative z-10 mt-2">Interactive CAD Viewer Placeholder</p>
          </div>
        </div>
      )}

      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              System Design & Engineering 
              {isApproved && <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 text-xs uppercase tracking-wider font-bold ml-2">Approved</span>}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review the rooftop CAD layout and electrical stringing diagrams.</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={handleRevision}
              disabled={isApproved}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <MessageSquareWarning className="w-4 h-4" /> Request Revision
            </button>
            <button 
              onClick={handleApprove}
              disabled={isApproved || isSubmitting}
              className={`px-5 py-2.5 rounded-xl font-bold shadow-lg transition-all flex items-center gap-2 ${
                isApproved 
                  ? 'bg-emerald-500 text-white shadow-emerald-500/25' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25'
              } disabled:cursor-not-allowed`}
            >
              {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Approving...</> : 
               isApproved ? <><CheckCircle2 className="w-4 h-4" /> Approved</> : 
               <><ThumbsUp className="w-4 h-4" /> Approve Design</>}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-[32px] p-2 shadow-sm border border-slate-200 dark:border-slate-800">
              <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-[24px] flex flex-col items-center justify-center text-slate-400 relative overflow-hidden border border-slate-100 dark:border-slate-800">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500 to-transparent"></div>
                <PenTool className="w-10 h-10 mb-3 opacity-50 relative z-10" />
                <span className="font-semibold text-slate-500 relative z-10">Rooftop_Layout_v2.dwg</span>
                <button 
                  onClick={() => setIsFullscreen(true)}
                  className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors relative z-10 border border-slate-200 dark:border-slate-700"
                >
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
                &quot;We had to move string 2 slightly west to avoid the plumbing vent shown in the survey photos. Everything else fits perfectly on the south-facing planes.&quot;
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
