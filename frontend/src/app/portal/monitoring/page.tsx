'use client';

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Sun, 
  Zap, 
  Cloud, 
  Battery, 
  Gauge, 
  ArrowUpRight, 
  Activity, 
  Wifi, 
  ShieldCheck, 
  Clock,
  Sparkles
} from "lucide-react";

export default function Monitoring() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Modern Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live Telemetry Feed
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Real-Time Inverter & Array Telemetry</h1>
          <p className="text-slate-500 text-sm mt-1">Direct high-frequency IoT readings from your bi-directional solar inverter.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 bg-white border border-slate-200/80 px-4 py-2 rounded-xl shadow-sm">
            <Wifi className="w-4 h-4 text-emerald-600" /> Inverter WiFi Signal: <strong>-58 dBm (Strong)</strong>
          </div>
        </div>
      </div>

      {/* Main Gauges & Power Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cinematic Radial Gauge */}
        <Card className="lg:col-span-2 bg-gradient-to-b from-white to-slate-50/50 border-slate-200/80 rounded-3xl shadow-sm p-8 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-6 left-6 flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Gauge className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-900 text-sm">Active Generation</span>
          </div>

          <div className="relative flex items-center justify-center w-72 h-72 rounded-full border-[12px] border-slate-100 my-8">
            <div className="absolute inset-0 rounded-full border-[12px] border-blue-600 border-l-transparent border-b-transparent -rotate-45 transition-all duration-1000 shadow-sm" />
            
            <div className="text-center z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Instant Output</span>
              <div className="text-6xl font-extrabold text-slate-900 tracking-tight">
                4.2<span className="text-2xl text-slate-400 font-medium ml-1">kW</span>
              </div>
              <div className="inline-flex items-center gap-1.5 mt-3 text-emerald-700 text-xs font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <Sun className="w-3.5 h-3.5 text-amber-500" /> 84% of Max Capacity (5.0 kW)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 w-full border-t border-slate-200/60 pt-6 text-center text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5 font-medium">Array Voltage</span>
              <strong className="text-sm font-bold text-slate-900">382.4 V DC</strong>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5 font-medium">Grid Frequency</span>
              <strong className="text-sm font-bold text-slate-900">50.02 Hz</strong>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5 font-medium">Internal Temp</span>
              <strong className="text-sm font-bold text-slate-900">41.2° C (Optimal)</strong>
            </div>
          </div>
        </Card>

        {/* Energy Balance Breakdown */}
        <div className="space-y-4">
          <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm p-6 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Grid Synchronization</span>
              <Cloud className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900">Exporting to Grid</div>
            <p className="text-xs text-emerald-600 font-semibold mt-1">1.4 kW net fed into DISCOM network</p>
            <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: '45%' }} />
            </div>
          </Card>

          <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm p-6 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Home Energy Demand</span>
              <Zap className="w-5 h-5 text-amber-500" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900">2.8 kW Active Load</div>
            <p className="text-xs text-slate-500 font-medium mt-1">100% supplied by solar rooftop</p>
            <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
              <div className="bg-blue-600 h-full rounded-full" style={{ width: '65%' }} />
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl text-white shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-blue-200 uppercase tracking-wider">Hardware Health</span>
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div className="text-xl font-bold">13 of 13 Optimizers Active</div>
            <p className="text-xs text-blue-100 mt-1 leading-relaxed">
              No shading degradation or ground faults detected across your panel strings.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
