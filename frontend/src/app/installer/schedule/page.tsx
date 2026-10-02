"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Wrench, CheckCircle2, Navigation, Phone, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Zap } from "lucide-react";

export default function SchedulePage() {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-24">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            Field Schedule <Zap className="w-8 h-8 text-blue-600 fill-blue-600/20" />
          </h1>
          <p className="text-slate-500 mt-2 text-lg">Manage your daily deployments and site surveys.</p>
        </motion.div>
        
        {/* Modern Date Carousel */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="flex items-center bg-white rounded-2xl p-1.5 shadow-sm border border-slate-200/60"
        >
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 rounded-xl"><ChevronLeft className="w-5 h-5" /></Button>
          <div className="px-6 py-2 bg-slate-900 text-white rounded-xl shadow-md font-semibold text-sm">
            Today, Oct 1
          </div>
          <Button variant="ghost" className="text-slate-500 hover:text-slate-900 font-medium rounded-xl">Tomorrow</Button>
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 rounded-xl"><ChevronRight className="w-5 h-5" /></Button>
        </motion.div>
      </div>

      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        
        {/* Completed Job - Glassy & Minimal */}
        <motion.div variants={item} className="group relative bg-white/60 backdrop-blur-xl border border-slate-200 rounded-[24px] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-2 bg-emerald-400" />
          <div className="flex flex-col md:flex-row">
            <div className="p-8 flex-1">
              <div className="flex items-center gap-4 mb-4">
                <span className="flex items-center gap-1.5 bg-emerald-100/80 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" /> Completed
                </span>
                <span className="text-sm font-semibold text-slate-400 flex items-center gap-1.5"><Clock className="w-4 h-4" /> 09:00 AM - 11:30 AM</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Site Survey: Johnson Farm</h3>
              <p className="text-slate-500 flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> 45 County Rd, Bastrop, TX</p>
            </div>
            <div className="bg-slate-50/50 p-8 md:w-72 border-t md:border-t-0 md:border-l border-slate-100 flex flex-col justify-center">
              <div className="text-center space-y-1">
                <div className="text-emerald-600 font-bold text-lg">100% Finalized</div>
                <div className="text-xs text-slate-400">All data synced to cloud</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Active Job - High Emphasis */}
        <motion.div variants={item} className="group relative bg-white border border-blue-200 rounded-[24px] shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden ring-4 ring-blue-50/50">
          <div className="absolute left-0 top-0 bottom-0 w-2 bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.5)]" />
          <div className="flex flex-col md:flex-row">
            <div className="p-8 flex-1">
              <div className="flex items-center gap-4 mb-4">
                <span className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-md animate-pulse">
                  <Wrench className="w-4 h-4" /> In Progress
                </span>
                <span className="text-sm font-bold text-blue-600 flex items-center gap-1.5"><Clock className="w-4 h-4" /> 01:00 PM - 05:00 PM</span>
              </div>
              <h3 className="text-3xl font-extrabold text-slate-900 mb-2">Installation: Smith Residence</h3>
              <p className="text-slate-600 flex items-center gap-2 mb-6 font-medium"><MapPin className="w-5 h-5 text-slate-400" /> 123 Sunny Lane, Austin, TX</p>
              
              <div className="flex flex-wrap items-center gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex -space-x-3">
                  <img src="https://i.pravatar.cc/100?img=11" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="Crew" />
                  <img src="https://i.pravatar.cc/100?img=12" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="Crew" />
                  <img src="https://i.pravatar.cc/100?img=33" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="Crew" />
                </div>
                <div className="h-8 w-px bg-slate-200" />
                <div className="text-sm">
                  <div className="font-bold text-slate-900">8.4 kW System</div>
                  <div className="text-slate-500 text-xs">24 Panels • Enphase</div>
                </div>
              </div>
            </div>
            
            <div className="bg-blue-50/50 p-8 md:w-72 border-t md:border-t-0 md:border-l border-blue-100 flex flex-col justify-center gap-4">
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 rounded-xl h-14 text-base font-bold transition-all hover:scale-105 active:scale-95">
                Enter Workspace
              </Button>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="bg-white border-blue-200 text-blue-700 hover:bg-blue-50 rounded-xl h-12 shadow-sm" title="Navigate">
                  <Navigation className="w-5 h-5" />
                </Button>
                <Button variant="outline" className="bg-white border-blue-200 text-blue-700 hover:bg-blue-50 rounded-xl h-12 shadow-sm" title="Call Customer">
                  <Phone className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
        
        {/* Future Job - Faded out */}
        <motion.div variants={item} className="group relative bg-white/40 backdrop-blur-sm border border-slate-200/60 rounded-[24px] overflow-hidden opacity-70 hover:opacity-100 transition-opacity duration-300">
          <div className="absolute left-0 top-0 bottom-0 w-2 bg-slate-300" />
          <div className="p-8">
            <div className="flex items-center gap-4 mb-3">
              <span className="flex items-center gap-1.5 bg-slate-100 text-slate-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-slate-200">
                Upcoming
              </span>
              <span className="text-sm font-semibold text-slate-400 flex items-center gap-1.5"><Clock className="w-4 h-4" /> Tomorrow, 08:00 AM</span>
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-1">Grid Tie-in: Davis House</h3>
            <p className="text-sm text-slate-500 flex items-center gap-2"><MapPin className="w-4 h-4" /> 890 Pine St, Round Rock, TX</p>
          </div>
        </motion.div>
        
      </motion.div>
    </div>
  );
}
