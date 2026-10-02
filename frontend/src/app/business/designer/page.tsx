"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Map, MousePointer2, Move, SquareDashedBottomCode, 
  Sun, Ruler, Undo2, Redo2, Save, Download, ChevronRight, 
  Settings2, Activity, Battery, Compass, Layers, Plus, Minus
} from "lucide-react";

export default function DesignerPage() {
  const [activeTool, setActiveTool] = useState("select");
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);

  const tools = [
    { id: "select", icon: MousePointer2, label: "Select" },
    { id: "pan", icon: Move, label: "Pan Map" },
    { id: "draw", icon: SquareDashedBottomCode, label: "Draw Roof" },
    { id: "panels", icon: Sun, label: "Place Panels" },
    { id: "measure", icon: Ruler, label: "Measure" },
  ];

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col font-sans relative overflow-hidden bg-slate-100 dark:bg-[#0B1120] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm m-4 lg:m-8">
      
      {/* Top Navigation Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <div className="hidden md:block">
            <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              Site Designer Pro
            </h1>
            <p className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">CAD & Performance Engine</p>
          </div>
          
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 hidden md:block mx-2"></div>
          
          <div className="relative w-64 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search address or coords..." 
              className="w-full pl-9 pr-4 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:text-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors" title="Undo">
            <Undo2 className="w-4 h-4" />
          </button>
          <button className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors" title="Redo">
            <Redo2 className="w-4 h-4" />
          </button>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            <Save className="w-4 h-4" /> <span className="hidden sm:inline">Save Draft</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/20 transition-all">
            <Download className="w-4 h-4" /> <span className="hidden sm:inline">Export BOM</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="absolute inset-0 z-0 bg-[#e5e7eb] dark:bg-[#1a202c]">
        {/* Simulated Satellite Background (using a subtle CSS grid and color tone) */}
        <div className="absolute inset-0 bg-[url('https://maps.googleapis.com/maps/api/staticmap?center=30.2672,-97.7431&zoom=20&size=1920x1080&maptype=satellite&key=YOUR_API_KEY')] bg-cover bg-center opacity-30 dark:opacity-20 grayscale-[0.3] mix-blend-multiply dark:mix-blend-overlay"></div>
        
        {/* Blueprint Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

        {/* Dummy 3D House Drawing */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-64 border-2 border-blue-500/50 bg-blue-500/10 backdrop-blur-sm rounded flex items-center justify-center transform rotate-12 cursor-crosshair group hover:border-blue-500 hover:bg-blue-500/20 transition-colors">
          <div className="text-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded shadow-lg">South Roof - 45° Pitch</span>
          </div>
          
          {/* Simulated Panels */}
          <div className="absolute inset-4 grid grid-cols-6 gap-1 opacity-80">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="bg-slate-900 border border-slate-700/50 rounded-sm shadow-inner" />
            ))}
          </div>
        </div>
      </div>

      {/* Floating Toolbar (Left) */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute left-4 top-24 z-20 flex flex-col gap-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-2 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg"
      >
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id)}
            className={`p-2.5 rounded-lg flex items-center justify-center group relative transition-all ${
              activeTool === tool.id 
                ? "bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400" 
                : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"
            }`}
          >
            <tool.icon className="w-5 h-5" />
            <span className="absolute left-full ml-3 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity">
              {tool.label}
            </span>
          </button>
        ))}
        
        <div className="w-8 h-px bg-slate-200 dark:bg-slate-700 my-1 mx-auto"></div>
        
        <button className="p-2.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center justify-center">
          <Map className="w-5 h-5" />
        </button>
        <button className="p-2.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center justify-center">
          <Layers className="w-5 h-5" />
        </button>
      </motion.div>

      {/* Map Zoom Controls (Bottom Left) */}
      <div className="absolute bottom-6 left-4 z-20 flex flex-col bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg overflow-hidden">
        <button className="p-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 border-b border-slate-200 dark:border-slate-700 transition-colors">
          <Plus className="w-4 h-4" />
        </button>
        <button className="p-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <Minus className="w-4 h-4" />
        </button>
      </div>

      {/* Right Properties Panel */}
      <AnimatePresence>
        {isRightPanelOpen && (
          <motion.div 
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="absolute right-4 top-24 bottom-6 w-80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl z-20 flex flex-col"
          >
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50 rounded-t-2xl">
              <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-blue-500" />
                Array Properties
              </h3>
              <button onClick={() => setIsRightPanelOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 hide-scrollbar space-y-6">
              
              {/* System Specs */}
              <div>
                <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider mb-3">System Specs</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50">
                    <span className="block text-xs text-slate-500 dark:text-slate-400">Total Capacity</span>
                    <span className="block text-lg font-bold text-slate-800 dark:text-white mt-0.5">9.6 kW</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50">
                    <span className="block text-xs text-slate-500 dark:text-slate-400">Panel Count</span>
                    <span className="block text-lg font-bold text-slate-800 dark:text-white mt-0.5">24</span>
                  </div>
                </div>
              </div>

              {/* Performance Estimator */}
              <div>
                <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider mb-3 flex items-center justify-between">
                  Performance
                  <Activity className="w-3.5 h-3.5 text-emerald-500" />
                </h4>
                <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 p-4 rounded-xl border border-emerald-500/20">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Est. Annual Prod.</span>
                    <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">14,250 kWh</span>
                  </div>
                  <div className="w-full bg-emerald-500/20 rounded-full h-1.5 mb-1">
                    <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                  <span className="text-xs text-emerald-600/80 dark:text-emerald-400/80">85% Offset</span>
                </div>
              </div>

              {/* Active Roof Segment */}
              <div>
                <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider mb-3">Selected Array</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                    <div className="flex items-center gap-2">
                      <Compass className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm text-slate-600 dark:text-slate-300">Azimuth</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-800 dark:text-white">180° (South)</span>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                    <div className="flex items-center gap-2">
                      <Battery className="w-4 h-4 text-amber-500" />
                      <span className="text-sm text-slate-600 dark:text-slate-300">Module Type</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-800 dark:text-white">400W Mono</span>
                  </div>
                </div>
              </div>

              <button className="w-full py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-sm font-semibold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-md">
                Configure Inverter
              </button>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Panel Button (if closed) */}
      {!isRightPanelOpen && (
        <button 
          onClick={() => setIsRightPanelOpen(true)}
          className="absolute right-4 top-24 z-20 p-2.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg text-slate-500 hover:text-blue-600 transition-colors"
        >
          <Settings2 className="w-5 h-5" />
        </button>
      )}

    </div>
  );
}
