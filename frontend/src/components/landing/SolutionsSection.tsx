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
  CheckCircle2,
  TrendingUp,
  Percent
} from "lucide-react";
import { Button } from "@/components/ui/button";

const SOLUTIONS = [
  {
    icon: Home,
    title: "Residential Rooftop Solar",
    tagline: "For Homes, Villas & Apartments",
    description: "High-efficiency Tier-1 Mono PERC panels designed to eliminate up to 90% of your home electricity bill with direct net-metering support.",
    stats: { primary: "Up to 90%", label: "Bill Reduction" },
    features: [
      "Zero upfront EMI plans available",
      "MNRE DBT Subsidy claim support (₹78,000)",
      "25-year linear performance warranty",
      "Smart Wi-Fi IoT energy monitoring"
    ],
    href: "/book-survey",
    accent: "emerald",
    badge: "Most Popular for Homes"
  },
  {
    icon: Building2,
    title: "Commercial & Business Solar",
    tagline: "For Offices, Schools & Hospitals",
    description: "Slash high daytime commercial tariffs with tailor-fit rooftop and carport solar installations that depreciate faster and accelerate ROI.",
    stats: { primary: "3-4 Years", label: "Typical Payback" },
    features: [
      "40% accelerated tax depreciation",
      "Flexible OPEX (RESCO) & CAPEX options",
      "Integrated active power factor control",
      "Guaranteed monthly generation SLA"
    ],
    href: "/book-survey",
    accent: "blue",
    badge: "High ROI for Business"
  },
  {
    icon: Factory,
    title: "Industrial & Megawatt Solar",
    tagline: "For Factories, Mills & Warehouses",
    description: "Heavy-duty solar architectures engineered for high-draw industrial loads with remote telemetry, zero export relays, and DG synchronization.",
    stats: { primary: "₹1.2 Cr+", label: "Avg. Yearly Savings" },
    features: [
      "Diesel generator (DG) synchronization kit",
      "High-voltage (HT 11kV/33kV) net metering",
      "SCADA real-time fleet analytics telemetry",
      "Central DISCOM grid stability compliance"
    ],
    href: "/book-survey",
    accent: "indigo",
    badge: "Heavy Duty Architecture"
  }
];

export default function SolutionsSection() {
  return (
    <section id="solutions" className="py-24 bg-gradient-to-b from-white via-slate-50/50 to-white relative overflow-hidden border-t border-slate-100">
      {/* Background Soft Ambient Blobs */}
      <div className="absolute top-10 right-0 w-[500px] h-[500px] bg-blue-100/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-0 w-[500px] h-[500px] bg-emerald-100/25 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10 max-w-7xl">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold mb-3.5 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Tailored Energy Solutions</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Solar Solutions Built for <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 bg-clip-text text-transparent">Every Need</span>
          </h2>
          <p className="text-slate-600 text-base md:text-lg mt-3.5 leading-relaxed">
            From residential rooftops claiming central subsidies to multi-megawatt industrial solar parks, SolarX powers high-yield clean energy transition with precision engineering.
          </p>
        </div>

        {/* 3 Modernized Solution Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {SOLUTIONS.map((sol, index) => {
            const Icon = sol.icon;
            const isEmerald = sol.accent === "emerald";
            const isBlue = sol.accent === "blue";

            return (
              <div 
                key={index}
                className={`rounded-[32px] p-8 bg-white border transition-all duration-300 flex flex-col justify-between group hover:-translate-y-2 relative overflow-hidden ${
                  isEmerald
                    ? "border-emerald-200/90 shadow-lg shadow-emerald-500/5 hover:border-emerald-300 hover:shadow-2xl hover:shadow-emerald-500/10"
                    : isBlue
                    ? "border-blue-200/90 shadow-lg shadow-blue-500/5 hover:border-blue-300 hover:shadow-2xl hover:shadow-blue-500/10"
                    : "border-indigo-200/90 shadow-lg shadow-indigo-500/5 hover:border-indigo-300 hover:shadow-2xl hover:shadow-indigo-500/10"
                }`}
              >
                {/* Subtle Card Glow */}
                <div className={`absolute -top-16 -right-16 w-44 h-44 rounded-full blur-3xl pointer-events-none ${
                  isEmerald ? "bg-emerald-200/40" : isBlue ? "bg-blue-200/40" : "bg-indigo-200/40"
                }`} />

                <div>
                  {/* Top Bar: Icon & Pill Badge */}
                  <div className="flex items-center justify-between gap-3 mb-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-xs ${
                      isEmerald 
                        ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                        : isBlue 
                        ? "bg-blue-50 text-blue-600 border border-blue-100" 
                        : "bg-indigo-50 text-indigo-600 border border-indigo-100"
                    }`}>
                      <Icon className="w-7 h-7" />
                    </div>

                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                      isEmerald
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : isBlue
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : "bg-indigo-50 text-indigo-700 border-indigo-200"
                    }`}>
                      {sol.badge}
                    </span>
                  </div>

                  <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
                    {sol.tagline}
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-3">
                    {sol.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    {sol.description}
                  </p>

                  {/* Impact Metric Strip */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between mb-6">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{sol.stats.label}</p>
                      <p className={`text-xl font-black ${
                        isEmerald ? "text-emerald-600" : isBlue ? "text-blue-600" : "text-indigo-600"
                      }`}>
                        {sol.stats.primary}
                      </p>
                    </div>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      isEmerald ? "bg-emerald-100 text-emerald-700" : isBlue ? "bg-blue-100 text-blue-700" : "bg-indigo-100 text-indigo-700"
                    }`}>
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Feature Checklist */}
                  <div className="space-y-3 mb-8 pt-2">
                    {sol.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2.5 text-xs font-medium text-slate-700">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${
                          isEmerald ? "text-emerald-500" : isBlue ? "text-blue-500" : "text-indigo-500"
                        }`} />
                        <span className="leading-tight">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Link href={sol.href}>
                  <Button 
                    className={`w-full h-12 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all duration-300 ${
                      isEmerald
                        ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/25 group-hover:shadow-md"
                        : isBlue
                        ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25 group-hover:shadow-md"
                        : "bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/25 group-hover:shadow-md"
                    }`}
                  >
                    <span>Request Property Assessment</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Feature Highlights Strip */}
        <div className="mt-16 max-w-5xl mx-auto p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-extrabold text-slate-900 text-sm">Tier-1 Guaranteed Equipment</h4>
            <p className="text-xs text-slate-500 mt-1">Only BloombergNEF Tier-1 mono PERC modules & high-efficiency hybrid inverters.</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Zap className="w-6 h-6" />
            </div>
            <h4 className="font-extrabold text-slate-900 text-sm">Fast-Track Net Metering</h4>
            <p className="text-xs text-slate-500 mt-1">Full state DISCOM liaisoning, sanctioning & bidirectional bi-meter commissioning.</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
              <Cpu className="w-6 h-6" />
            </div>
            <h4 className="font-extrabold text-slate-900 text-sm">IoT Telemetry & Alerts</h4>
            <p className="text-xs text-slate-500 mt-1">Cloud telemetry monitoring, real-time daily generation logs, and automated SLA alerts.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
