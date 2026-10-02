"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ShieldAlert, FileText, CheckCircle2, Wrench, Lock } from "lucide-react";

export default function JobsPage() {
  const [activeStep, setActiveStep] = useState(3);
  const [tasks, setTasks] = useState([false, false, false]);

  const toggleTask = (index: number) => {
    const newTasks = [...tasks];
    newTasks[index] = !newTasks[index];
    setTasks(newTasks);
  };

  const progress = 50;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-24">
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Active Deployment</h1>
          <p className="text-slate-500 mt-2 text-lg">Smith Residence • 123 Sunny Lane</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
          <Button variant="outline" className="text-rose-600 border-rose-200 bg-rose-50 hover:bg-rose-100 rounded-xl h-11 font-medium shadow-sm">
            <ShieldAlert className="w-4 h-4 mr-2" /> Report Issue
          </Button>
          <Button className="bg-slate-900 text-white hover:bg-slate-800 rounded-xl h-11 font-medium shadow-md">
            <FileText className="w-4 h-4 mr-2" /> System Design
          </Button>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
        className="bg-white rounded-[32px] border border-slate-200 shadow-xl overflow-hidden"
      >
        {/* Sleek Progress Header */}
        <div className="bg-slate-900 text-white p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="text-blue-400 font-semibold tracking-widest text-sm uppercase mb-1">Status</div>
              <h2 className="text-2xl font-bold">DC Optimizer Integration</h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="font-bold text-3xl">{progress}%</div>
                <div className="text-slate-400 text-sm font-medium">Phase 3 of 5</div>
              </div>
              {/* Circular SVG Progress */}
              <div className="relative w-16 h-16">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="32" cy="32" r="28" className="stroke-slate-700" strokeWidth="6" fill="none" />
                  <circle cx="32" cy="32" r="28" className="stroke-blue-500 transition-all duration-1000 ease-out" strokeWidth="6" fill="none" strokeDasharray="175" strokeDashoffset={175 - (175 * progress) / 100} strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Stepper Content */}
        <div className="p-4 sm:p-8">
          <div className="relative border-l-2 border-slate-100 ml-6 space-y-8 pb-4">
            
            {/* Step 1: Completed */}
            <div className="relative pl-8 group">
              <div className="absolute left-[-17px] bg-emerald-500 text-white w-8 h-8 rounded-full flex items-center justify-center ring-4 ring-white shadow-sm">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-400 text-lg line-through decoration-slate-300">Safety & Site Prep</h4>
              <p className="text-sm text-slate-400 mt-1">Hazard assessment and OSHA compliance.</p>
            </div>
            
            {/* Step 2: Completed */}
            <div className="relative pl-8 group">
              <div className="absolute left-[-17px] bg-emerald-500 text-white w-8 h-8 rounded-full flex items-center justify-center ring-4 ring-white shadow-sm">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-400 text-lg line-through decoration-slate-300">Racking & Standoffs</h4>
              <p className="text-sm text-slate-400 mt-1">Torque verification on all penetrations.</p>
            </div>

            {/* Step 3: Active */}
            <div className="relative pl-8">
              <div className="absolute left-[-21px] bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center ring-8 ring-blue-50 shadow-lg z-10">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="bg-blue-50/50 rounded-2xl border border-blue-100 p-6 -mt-4 shadow-sm">
                <h4 className="font-extrabold text-blue-900 text-xl mb-1">DC Optimizer Integration</h4>
                <p className="text-sm text-blue-700/80 mb-6 font-medium">Mount optimizers, run string wiring, and execute continuity tests.</p>
                
                <div className="space-y-3 bg-white p-2 rounded-xl shadow-sm border border-slate-100">
                  <label className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group">
                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${tasks[0] ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 group-hover:border-blue-400'}`}>
                      {tasks[0] && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={tasks[0]} onChange={() => toggleTask(0)} />
                    <span className={`text-sm font-semibold transition-colors ${tasks[0] ? 'text-slate-400 line-through' : 'text-slate-700'}`}>Mount DC optimizers to racking rails</span>
                  </label>
                  
                  <label className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group">
                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${tasks[1] ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 group-hover:border-blue-400'}`}>
                      {tasks[1] && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={tasks[1]} onChange={() => toggleTask(1)} />
                    <span className={`text-sm font-semibold transition-colors ${tasks[1] ? 'text-slate-400 line-through' : 'text-slate-700'}`}>Run PV wire strings to junction box</span>
                  </label>

                  <label className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group">
                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${tasks[2] ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 group-hover:border-blue-400'}`}>
                      {tasks[2] && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={tasks[2]} onChange={() => toggleTask(2)} />
                    <span className={`text-sm font-semibold transition-colors ${tasks[2] ? 'text-slate-400 line-through' : 'text-slate-700'}`}>Verify string voltage & ground continuity</span>
                  </label>
                </div>

                <div className="mt-8 flex justify-end">
                  <Button 
                    className={`rounded-xl px-8 py-6 text-base font-bold shadow-md transition-all ${
                      tasks.every(t => t) ? "bg-blue-600 hover:bg-blue-700 text-white hover:scale-105" : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    Mark Phase Complete
                  </Button>
                </div>
              </div>
            </div>

            {/* Step 4: Pending */}
            <div className="relative pl-8 pt-4">
              <div className="absolute left-[-15px] bg-slate-100 text-slate-400 w-7 h-7 rounded-full flex items-center justify-center ring-4 ring-white border border-slate-200">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <h4 className="font-bold text-slate-400 text-lg">Inverter & Grid Tie-in</h4>
            </div>
            
            {/* Step 5: Pending */}
            <div className="relative pl-8 pt-4">
              <div className="absolute left-[-15px] bg-slate-100 text-slate-400 w-7 h-7 rounded-full flex items-center justify-center ring-4 ring-white border border-slate-200">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <h4 className="font-bold text-slate-400 text-lg">Commissioning</h4>
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
}
