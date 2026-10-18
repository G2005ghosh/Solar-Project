"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Sun, 
  IndianRupee, 
  Sparkles, 
  Leaf, 
  ArrowRight, 
  CheckCircle2, 
  Zap, 
  Sliders,
  ShieldCheck,
  TrendingDown
} from "lucide-react";
import Link from "next/link";

export default function CalculatorTeaser() {
  const [bill, setBill] = useState(6500);
  const [pincode, setPincode] = useState("110001");
  const [roofType, setRoofType] = useState<"flat" | "sloped">("flat");

  // Realistic Indian Rooftop Solar Calculations
  const averageTariff = 8.5; // ₹8.5 / kWh
  const monthlyUnits = bill / averageTariff;
  const recommendedKw = Number(Math.max(1, (monthlyUnits / 120)).toFixed(1));
  const yearlySavings = Math.round(bill * 12 * 0.88); // 88% offset
  const treesEquivalent = Math.round(recommendedKw * 14);

  // Central PM Surya Ghar: Muft Bijli Yojana Subsidies
  let estimatedSubsidy = 0;
  if (recommendedKw >= 3) {
    estimatedSubsidy = 78000;
  } else if (recommendedKw >= 2) {
    estimatedSubsidy = 60000;
  } else {
    estimatedSubsidy = 30000;
  }

  return (
    <section id="calculator" className="py-24 bg-slate-50/60 border-t border-slate-200/80 relative overflow-hidden">
      {/* Background Lighting Elements */}
      <div className="absolute top-1/2 left-10 -translate-y-1/2 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10 max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold mb-3.5 shadow-xs">
            <Sliders className="w-3.5 h-3.5 text-blue-600" />
            <span>Interactive Rooftop Solar ROI</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Calculate Your Solar <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 bg-clip-text text-transparent">Power &amp; Savings</span>
          </h2>
          <p className="text-slate-600 text-base md:text-lg mt-3 leading-relaxed">
            See your recommended system size, instant PM Surya Ghar central subsidy entitlement, and annual utility bill savings in seconds.
          </p>
        </div>

        {/* 2-Column Calculator Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-6xl mx-auto">
          {/* Inputs Column */}
          <motion.div 
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-6 bg-white border border-slate-200/90 rounded-[32px] p-7 md:p-8 shadow-xl shadow-slate-200/40 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <div>
                  <h3 className="text-xl font-black text-slate-900">Your Energy Usage</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Slide to set your average monthly DISCOM electricity bill</p>
                </div>
                <div className="px-4 py-2 rounded-2xl bg-blue-50 text-blue-700 font-black text-xl border border-blue-100/90 shadow-xs">
                  ₹{bill.toLocaleString("en-IN")}
                </div>
              </div>

              {/* Slider */}
              <div className="py-7 space-y-4">
                <div className="flex justify-between text-xs font-bold text-slate-400">
                  <span>₹1,000 / mo</span>
                  <span>₹25,000 / mo</span>
                </div>
                <input 
                  type="range" 
                  min="1000" 
                  max="25000" 
                  step="500"
                  value={bill}
                  onChange={(e) => setBill(Number(e.target.value))}
                  className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              {/* PIN Code & Roof Architecture Selection */}
              <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">PIN / Postal Code</label>
                  <Input 
                    placeholder="e.g. 110001" 
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="bg-slate-50/80 border-slate-200 text-xs rounded-xl h-11 focus:bg-white" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">Roof Architecture</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRoofType("flat")}
                      className={`h-11 rounded-xl text-xs font-bold border transition-all ${
                        roofType === "flat"
                          ? "border-blue-600 bg-blue-50/80 text-blue-700 ring-2 ring-blue-500/20 shadow-xs"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      Flat Roof
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoofType("sloped")}
                      className={`h-11 rounded-xl text-xs font-bold border transition-all ${
                        roofType === "sloped"
                          ? "border-blue-600 bg-blue-50/80 text-blue-700 ring-2 ring-blue-500/20 shadow-xs"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      Sloped Roof
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Updated with MNRE 2026 Subsidy Rules
              </span>
              <span className="hidden sm:inline text-slate-400">Net Metering Ready</span>
            </div>
          </motion.div>

          {/* Outputs Column: 4 Stat Cards + Dark Modern Banner */}
          <motion.div 
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-6 flex flex-col justify-between gap-4"
          >
            <div className="grid grid-cols-2 gap-4">
              {/* Recommended Size */}
              <Card className="bg-white border-slate-200/90 shadow-lg shadow-slate-200/30 rounded-3xl p-5 hover:border-slate-300 hover:shadow-xl transition-all">
                <CardContent className="p-0">
                  <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center mb-3">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">System Capacity</div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{recommendedKw} kWp</div>
                  <p className="text-xs text-slate-500 mt-1">Mono PERC Tier-1 Modules</p>
                </CardContent>
              </Card>

              {/* Yearly Savings */}
              <Card className="bg-white border-slate-200/90 shadow-lg shadow-slate-200/30 rounded-3xl p-5 hover:border-slate-300 hover:shadow-xl transition-all">
                <CardContent className="p-0">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mb-3">
                    <IndianRupee className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Yearly Savings</div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1">₹{yearlySavings.toLocaleString("en-IN")}</div>
                  <p className="text-xs text-emerald-700/80 font-medium mt-1">~88% Electricity Offset</p>
                </CardContent>
              </Card>

              {/* Central Subsidy */}
              <Card className="bg-white border-slate-200/90 shadow-lg shadow-slate-200/30 rounded-3xl p-5 hover:border-slate-300 hover:shadow-xl transition-all">
                <CardContent className="p-0">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mb-3">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Govt. DBT Subsidy</div>
                  <div className="text-2xl sm:text-3xl font-black text-blue-600 mt-1">₹{estimatedSubsidy.toLocaleString("en-IN")}</div>
                  <p className="text-xs text-blue-700/80 font-medium mt-1">PM Surya Ghar eligible</p>
                </CardContent>
              </Card>

              {/* Environmental Offset */}
              <Card className="bg-white border-slate-200/90 shadow-lg shadow-slate-200/30 rounded-3xl p-5 hover:border-slate-300 hover:shadow-xl transition-all">
                <CardContent className="p-0">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mb-3">
                    <Leaf className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Trees Planted Eq.</div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{treesEquivalent} Trees</div>
                  <p className="text-xs text-slate-500 mt-1">Lifetime Carbon Relief</p>
                </CardContent>
              </Card>
            </div>

            {/* CTA Banner */}
            <div className="p-6 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div>
                <p className="font-extrabold text-base tracking-tight">Want a certified 3D CAD roof survey?</p>
                <p className="text-xs text-slate-400 mt-0.5">Get exact shadow analysis, LiDAR roof contours & guaranteed generation numbers.</p>
              </div>
              <Link href="/book-survey" className="shrink-0 w-full sm:w-auto">
                <Button className="w-full sm:w-auto rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-3 shadow-md shadow-blue-500/25 flex items-center justify-center gap-2">
                  <span>Get Official Quote</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
