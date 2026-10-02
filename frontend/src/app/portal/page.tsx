'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Zap, 
  Sun, 
  Battery, 
  Leaf, 
  CheckCircle2, 
  ArrowUpRight, 
  Calendar, 
  ShieldCheck, 
  CloudSun,
  Activity,
  Download
} from "lucide-react";
import Link from "next/link";

export default function CustomerDashboard() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Modern Greeting Banner */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-8 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 rounded-3xl text-white shadow-xl shadow-blue-500/10 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Grid Synchronized & Online
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Welcome back, John!</h1>
          <p className="text-blue-100 text-sm mt-1 max-w-xl">
            Your rooftop solar system is currently operating at <strong className="text-white">98% efficiency</strong>. Generating clean power for your home today.
          </p>
        </div>
        <div className="relative z-10 flex gap-3">
          <Link href="/portal/monitoring">
            <Button className="bg-white text-blue-700 hover:bg-blue-50 font-bold rounded-2xl shadow-md">
              <Activity className="w-4 h-4 mr-2" /> Live Telemetry
            </Button>
          </Link>
        </div>
      </header>

      {/* Modern Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Sun className="w-6 h-6 group-hover:rotate-45 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> +14% vs avg
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today's Generation</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">
              24.5 <span className="text-sm font-semibold text-slate-500">kWh</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">Peak output: 4.8 kW at 1:15 PM</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Zap className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                Self-Powered
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Power Flow</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">
              4.2 <span className="text-sm font-semibold text-slate-500">kW</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">Home load: 2.8 kW • Export: 1.4 kW</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Battery className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                100% Offset
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estimated Lifetime Savings</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">
              ₹1,42,850
            </div>
            <p className="text-xs text-slate-500 mt-2">Saved across 11 billing cycles</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
                <Leaf className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700">
                Eco Impact
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">CO₂ Offset</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">
              2.8 <span className="text-sm font-semibold text-slate-500">Tons</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">Equivalent to 45 trees planted</p>
          </CardContent>
        </Card>
      </div>

      {/* Production Chart & Milestone Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-white border-slate-200/80 rounded-3xl shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Energy Generation Trend</h3>
              <p className="text-xs text-slate-500">Daily kWh output recorded across the last 7 days</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                7-Day Total: 168.2 kWh
              </span>
            </div>
          </div>

          <div className="h-64 flex items-end justify-between px-2 pt-6 gap-3">
            {[
              { day: 'Mon', kwh: 22.4, height: 65 },
              { day: 'Tue', kwh: 26.1, height: 78 },
              { day: 'Wed', kwh: 28.5, height: 86 },
              { day: 'Thu', kwh: 19.8, height: 58 },
              { day: 'Fri', kwh: 24.2, height: 72 },
              { day: 'Sat', kwh: 27.6, height: 82 },
              { day: 'Sun', kwh: 24.5, height: 74 },
            ].map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="w-full bg-slate-100 rounded-2xl h-48 flex items-end p-1.5 overflow-hidden">
                  <div 
                    className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 rounded-xl transition-all duration-500 group-hover:from-blue-500 group-hover:to-cyan-400 relative"
                    style={{ height: `${d.height}%` }}
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                      {d.kwh}k
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-500">{d.day}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Project Lifecycle Checkpoints */}
        <Card className="bg-white border-slate-200/80 rounded-3xl shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Project Timeline</h3>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                Active System
              </span>
            </div>

            <div className="space-y-4 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-100 mt-4">
              {[
                { title: 'Site Survey & Dimension Audit', date: 'Done', done: true },
                { title: 'Engineer Shadow & CAD Layout', date: 'Done', done: true },
                { title: 'Hardware Delivery & Installation', date: 'Done', done: true },
                { title: 'DISCOM Net-Meter & Bi-Directional Grid', date: 'Connected', done: true },
              ].map((step, idx) => (
                <div key={idx} className="relative flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 z-10 shadow-sm shadow-blue-500/30">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="flex-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{step.title}</span>
                    <span className="text-emerald-600 font-bold">{step.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 mt-6 flex justify-between items-center text-xs">
            <span className="text-slate-500">Need service or maintenance?</span>
            <Link href="/portal/service-requests">
              <Button size="sm" variant="outline" className="rounded-xl border-slate-200">
                Raise Ticket
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
