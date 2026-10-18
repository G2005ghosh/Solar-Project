"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Sun, Leaf, Battery, IndianRupee, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";

export default function CalculatorTeaser() {
  const [bill, setBill] = useState(6500); // INR bill
  const [roofType, setRoofType] = useState<"sloped" | "flat">("flat");
  const [pincode, setPincode] = useState("");

  // Realistic Indian rooftop solar formulas
  // e.g. ₹6,500 bill ~ 800 units/mo ~ 6.5 kWp system
  const recommendedKw = (bill / 1000).toFixed(1);
  const yearlySavings = Math.round(bill * 12 * 0.88);
  const estimatedSubsidy = parseFloat(recommendedKw) >= 3 ? 78000 : Math.round(parseFloat(recommendedKw) * 26000);
  const treesEquivalent = Math.round(parseFloat(recommendedKw) * 14);

  return (
    <section id="calculator" className="py-24 bg-gradient-to-b from-white via-slate-50/60 to-white relative overflow-hidden border-t border-slate-100">
      {/* Background Soft Blobs */}
      <div className="absolute top-1/2 left-0 w-80 h-80 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-emerald-100/30 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10 max-w-6xl">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold mb-3 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Interactive Rooftop Estimator</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
            Calculate Your <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Solar Savings</span>
          </h2>
          <p className="text-slate-500 text-base md:text-lg mt-3 leading-relaxed">
            Estimate your monthly utility offset, central subsidy eligibility, and payback period in seconds.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Inputs Column */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-6 bg-white p-7 sm:p-9 rounded-[32px] border border-slate-200/90 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">Your Energy Usage</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Slide to set your average monthly DISCOM bill</p>
                </div>
                <div className="px-3.5 py-1.5 rounded-2xl bg-blue-50 text-blue-700 font-extrabold text-lg border border-blue-200/60">
                  ₹{bill.toLocaleString("en-IN")}
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-500 mb-2">
                    <span>₹1,000 / mo</span>
                    <span>₹25,000 / mo</span>
                  </div>
                  <input 
                    type="range" 
                    min="1000" 
                    max="25000" 
                    step="500" 
                    value={bill}
                    onChange={(e) => setBill(parseInt(e.target.value))}
                    className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">PIN / Postal Code</label>
                    <Input 
                      placeholder="e.g. 110001" 
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="bg-slate-50/80 border-slate-200 text-xs rounded-xl h-11" 
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">Roof Architecture</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRoofType("flat")}
                        className={`h-11 rounded-xl text-xs font-bold border transition-all ${
                          roofType === "flat"
                            ? "border-blue-600 bg-blue-50/60 text-blue-700 ring-2 ring-blue-500/20"
                            : "border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        Flat Roof
                      </button>
                      <button
                        type="button"
                        onClick={() => setRoofType("sloped")}
                        className={`h-11 rounded-xl text-xs font-bold border transition-all ${
                          roofType === "sloped"
                            ? "border-blue-600 bg-blue-50/60 text-blue-700 ring-2 ring-blue-500/20"
                            : "border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        Sloped Roof
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Updated with MNRE 2026 Subsidy Rules
              </span>
            </div>
          </motion.div>

          {/* Outputs Column */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-6 flex flex-col justify-between gap-4"
          >
            <div className="grid grid-cols-2 gap-4">
              {/* Recommended Size */}
              <Card className="bg-white border-slate-200/90 shadow-sm rounded-3xl p-5 hover:shadow-md transition-shadow">
                <CardContent className="p-0">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-400">System Capacity</div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{recommendedKw} kWp</div>
                  <p className="text-[11px] text-slate-500 mt-1">Mono PERC Tier-1 Modules</p>
                </CardContent>
              </Card>

              {/* Yearly Savings */}
              <Card className="bg-white border-slate-200/90 shadow-sm rounded-3xl p-5 hover:shadow-md transition-shadow">
                <CardContent className="p-0">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                    <IndianRupee className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-400">Yearly Savings</div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1">₹{yearlySavings.toLocaleString("en-IN")}</div>
                  <p className="text-[11px] text-slate-500 mt-1">~88% Electricity Offset</p>
                </CardContent>
              </Card>

              {/* Central Subsidy */}
              <Card className="bg-white border-slate-200/90 shadow-sm rounded-3xl p-5 hover:shadow-md transition-shadow">
                <CardContent className="p-0">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-400">Govt. DBT Subsidy</div>
                  <div className="text-2xl sm:text-3xl font-black text-blue-600 mt-1">₹{estimatedSubsidy.toLocaleString("en-IN")}</div>
                  <p className="text-[11px] text-slate-500 mt-1">PM Surya Ghar eligible</p>
                </CardContent>
              </Card>

              {/* Environmental Offset */}
              <Card className="bg-white border-slate-200/90 shadow-sm rounded-3xl p-5 hover:shadow-md transition-shadow">
                <CardContent className="p-0">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                    <Leaf className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-400">Trees Planted Eq.</div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{treesEquivalent} Trees</div>
                  <p className="text-[11px] text-slate-500 mt-1">Lifetime Carbon Relief</p>
                </CardContent>
              </Card>
            </div>

            {/* CTA Banner */}
            <div className="p-6 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div>
                <p className="font-extrabold text-base">Want a certified 3D CAD roof survey?</p>
                <p className="text-xs text-slate-400 mt-0.5">Get exact shadow analysis and guaranteed generation numbers.</p>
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
