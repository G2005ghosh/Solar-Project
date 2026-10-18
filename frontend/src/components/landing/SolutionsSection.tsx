"use client";

import React from "react";
import Link from "next/link";
import { 
  Home, 
  Building2, 
  Factory, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Cpu, 
  CheckCircle2 
} from "lucide-react";
import { Button } from "@/components/ui/button";

const SOLUTIONS = [
  {
    icon: Home,
    title: "Residential Rooftop Solar",
    tagline: "For Homes, Villas & Apartments",
    description: "High-efficiency Tier-1 Mono PERC panels designed to eliminate up to 90% of your home electricity bill with direct net-metering support.",
    features: ["Zero upfront EMI plans", "MNRE DBT Subsidy claim support", "25-year performance warranty", "Smart Wi-Fi energy monitoring"],
    href: "/services/residential",
    accent: "emerald"
  },
  {
    icon: Building2,
    title: "Commercial & Business Solar",
    tagline: "For Offices, Schools & Hospitals",
    description: "Slash high daytime commercial tariffs with tailor-fit rooftop and carport solar installations that depreciate faster and accelerate ROI.",
    features: ["40% accelerated tax depreciation", "Custom OPEX / CAPEX models", "Integrated power factor control", "3-5 years typical payback"],
    href: "/services/commercial",
    accent: "blue"
  },
  {
    icon: Factory,
    title: "Industrial & Megawatt Solar",
    tagline: "For Factories, Mills & Warehouses",
    description: "Heavy-duty solar architectures engineered for high-draw industrial loads with remote telemetry, zero export relays, and DG synchronization.",
    features: ["DG synchronization kit", "High-voltage HT net metering", "SCADA real-time fleet analytics", "Grid stability compliance"],
    href: "/services/industrial",
    accent: "indigo"
  }
];

export default function SolutionsSection() {
  return (
    <section id="solutions" className="py-24 bg-white relative overflow-hidden border-t border-slate-100">
      {/* Background Soft Blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50/80 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-50/60 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold mb-3 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Tailored Energy Solutions</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
            Solar Solutions Built for <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Every Need</span>
          </h2>
          <p className="text-slate-500 text-base md:text-lg mt-3 leading-relaxed">
            From residential rooftops claiming central subsidies to high-yield industrial solar arrays, SolarX powers every transition to clean energy.
          </p>
        </div>

        {/* 3 Solution Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
          {SOLUTIONS.map((sol, index) => {
            const Icon = sol.icon;
            return (
              <div 
                key={index}
                className="rounded-[32px] p-8 border border-slate-200/90 bg-white hover:border-slate-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 relative overflow-hidden"
              >
                {/* Glow accent */}
                <div className={`absolute top-0 right-0 w-40 h-40 ${
                  sol.accent === "emerald" ? "bg-emerald-500/10" : sol.accent === "blue" ? "bg-blue-500/10" : "bg-indigo-500/10"
                } blur-2xl rounded-full pointer-events-none`} />

                <div>
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-105 ${
                    sol.accent === "emerald" 
                      ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                      : sol.accent === "blue" 
                      ? "bg-blue-50 text-blue-600 border border-blue-100" 
                      : "bg-indigo-50 text-indigo-600 border border-indigo-100"
                  }`}>
                    <Icon className="w-7 h-7" />
                  </div>

                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    {sol.tagline}
                  </span>
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-3">
                    {sol.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
                    {sol.description}
                  </p>

                  <div className="space-y-2.5 mb-8 pt-4 border-t border-slate-100">
                    {sol.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${
                          sol.accent === "emerald" ? "text-emerald-500" : sol.accent === "blue" ? "text-blue-500" : "text-indigo-500"
                        }`} />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Link href="/book-survey">
                  <Button 
                    className={`w-full py-3.5 rounded-full font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all ${
                      sol.accent === "emerald"
                        ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20"
                        : sol.accent === "blue"
                        ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20"
                        : "bg-slate-900 hover:bg-slate-800 text-white"
                    }`}
                  >
                    <span>Request Property Assessment</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Feature Highlights Strip */}
        <div className="mt-16 max-w-5xl mx-auto p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="flex flex-col items-center">
            <ShieldCheck className="w-8 h-8 text-emerald-600 mb-2" />
            <h4 className="font-extrabold text-slate-900 text-sm">Tier-1 Guaranteed Equipment</h4>
            <p className="text-xs text-slate-500 mt-1">Only BloombergNEF Tier-1 modules and hybrid inverters.</p>
          </div>
          <div className="flex flex-col items-center">
            <Zap className="w-8 h-8 text-blue-600 mb-2" />
            <h4 className="font-extrabold text-slate-900 text-sm">Fast-Track Net Metering</h4>
            <p className="text-xs text-slate-500 mt-1">End-to-end DISCOM sanctioning and meter testing handled.</p>
          </div>
          <div className="flex flex-col items-center">
            <Cpu className="w-8 h-8 text-indigo-600 mb-2" />
            <h4 className="font-extrabold text-slate-900 text-sm">IoT Telemetry &amp; Alerts</h4>
            <p className="text-xs text-slate-500 mt-1">Real-time daily yield tracking and inverter error alerts.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
