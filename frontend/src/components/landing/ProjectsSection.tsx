"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  FolderKanban, 
  MapPin, 
  Leaf, 
  ArrowRight 
} from "lucide-react";
import { Button } from "@/components/ui/button";

const FEATURED_PROJECTS = [
  {
    title: "Green Meadows Villa Rooftop",
    location: "Sector 14, Gurugram, HR",
    category: "Residential",
    capacity: "8.5 kWp",
    panels: "16x Bifacial 535W",
    inverter: "8 kW Hybrid Three-Phase",
    savings: "₹1,18,000 / year",
    co2Offset: "10.4 Tons / yr",
    commissioned: "August 2026",
    status: "Active • Grid Connected",
    accent: "emerald"
  },
  {
    title: "Apex Logistics Hub Carport & Roof",
    location: "NH-8 Industrial Corridor, Manesar",
    category: "Commercial",
    capacity: "75 kWp",
    panels: "140x 540W Tier-1 Modules",
    inverter: "60 kW Sungrow Inverter",
    savings: "₹11,40,000 / year",
    co2Offset: "92 Tons / yr",
    commissioned: "June 2026",
    status: "Active • Grid Connected",
    accent: "blue"
  },
  {
    title: "Heritage Public Senior School",
    location: "Vasant Kunj, New Delhi",
    category: "Institutional",
    capacity: "25 kWp",
    panels: "46x 545W Mono PERC",
    inverter: "20 kW SolarEdge Inverter",
    savings: "₹3,85,000 / year",
    co2Offset: "31 Tons / yr",
    commissioned: "September 2026",
    status: "Active • Grid Connected",
    accent: "indigo"
  }
];

export default function ProjectsSection() {
  const [filter, setFilter] = useState<"All" | "Residential" | "Commercial" | "Institutional">("All");

  const filteredProjects = filter === "All" 
    ? FEATURED_PROJECTS 
    : FEATURED_PROJECTS.filter(p => p.category === filter);

  return (
    <section id="projects" className="py-24 bg-slate-50/70 relative overflow-hidden border-t border-slate-200/80">
      <div className="container mx-auto px-6 relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold mb-3 shadow-xs">
            <FolderKanban className="w-3.5 h-3.5 text-blue-600" />
            <span>Proven Field Track Record</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
            Featured <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Solar Installations</span>
          </h2>
          <p className="text-slate-500 text-base md:text-lg mt-3">
            Explore live commissioned solar projects saving lakhs in electricity bills every month across India.
          </p>

          {/* Filter Pills */}
          <div className="mt-8 inline-flex items-center p-1 bg-white rounded-full border border-slate-200/80 shadow-xs">
            {(["All", "Residential", "Commercial", "Institutional"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filter === cat
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
          {filteredProjects.map((proj, idx) => (
            <div 
              key={idx}
              className="bg-white rounded-[32px] p-7 border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 relative"
            >
              <div>
                {/* Header Strip */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                    proj.accent === "emerald"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : proj.accent === "blue"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-indigo-50 text-indigo-700 border-indigo-200"
                  }`}>
                    {proj.category}
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{proj.status}</span>
                  </div>
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 tracking-tight leading-snug group-hover:text-blue-600 transition-colors">
                  {proj.title}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 mb-5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{proj.location}</span>
                </div>

                {/* Specs Box */}
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-2 mb-6 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">System Capacity</span>
                    <span className="font-extrabold text-slate-900 text-sm">{proj.capacity}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Annual Savings</span>
                    <span className="font-bold text-emerald-600">{proj.savings}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Carbon Offset</span>
                    <span className="font-bold text-slate-700 flex items-center gap-1">
                      <Leaf className="w-3 h-3 text-emerald-500" />
                      {proj.co2Offset}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Commissioned</span>
                    <span className="font-medium text-slate-600">{proj.commissioned}</span>
                  </div>
                </div>
              </div>

              <Link href="/book-survey">
                <Button 
                  variant="outline"
                  className="w-full py-3 rounded-full border-slate-200 hover:border-blue-600 hover:text-blue-600 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Build Similar System</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
