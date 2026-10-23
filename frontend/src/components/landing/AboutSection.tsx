"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ShieldCheck, 
  Award, 
  Sun, 
  CheckCircle, 
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ContactTeamModal from "@/components/landing/ContactTeamModal";

const STATS = [
  { value: "45 MW+", label: "Clean Solar Installed" },
  { value: "1,200+", label: "Homes & EPCs Powered" },
  { value: "₹42 Cr+", label: "Utility Bills Saved" },
  { value: "99.4%", label: "First-Pass DISCOM Approvals" }
];

export default function AboutSection() {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  return (
    <section id="about" className="py-24 bg-white relative overflow-hidden border-t border-slate-100">
      <div className="container mx-auto px-6 relative z-10 max-w-6xl">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Mission & Story */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold shadow-xs">
              <Sun className="w-3.5 h-3.5 text-blue-600" />
              <span>About ApnaSolar Technologies</span>
            </div>

            <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Democratizing Clean Solar Power with <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">AI &amp; Precision Engineering</span>
            </h2>

            <p className="text-slate-600 text-base leading-relaxed">
              Founded to eliminate the complexity of rooftop solar adoption, ApnaSolar unifies 3D drone roof modeling, direct DISCOM net-metering synchronization, and Tier-1 solar supply chains under one seamless digital platform.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Award className="w-4 h-4" />
                </div>
                <h4 className="font-extrabold text-slate-900 text-sm">MNRE Registered EPC</h4>
                <p className="text-xs text-slate-500">Authorized channel partner for PM Surya Ghar Muft Bijli Yojana subsidies.</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h4 className="font-extrabold text-slate-900 text-sm">25-Year Generation SLA</h4>
                <p className="text-xs text-slate-500">Guaranteed linear power output and dedicated field service technicians.</p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link href="/book-survey">
                <Button className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-3 shadow-md shadow-blue-500/20 flex items-center gap-2">
                  <span>Schedule Site Survey</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
              <Button 
                variant="outline" 
                onClick={() => setIsContactModalOpen(true)}
                className="rounded-full border-blue-200 bg-blue-50/60 hover:bg-blue-100 text-blue-700 hover:text-blue-800 font-bold text-xs px-6 py-3 shadow-xs transition-colors"
              >
                <span>Contact Our Team</span>
              </Button>
            </div>
          </div>

          {/* Right Column: Live Proof & Key Milestones Card */}
          <div className="lg:col-span-5">
            <div className="bg-gradient-to-br from-slate-900 to-blue-950 p-8 rounded-[36px] text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 blur-3xl rounded-full pointer-events-none" />

              <div className="relative z-10 space-y-6">
                <div>
                  <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider block mb-1">
                    ApnaSolar Impact
                  </span>
                  <h3 className="text-2xl font-black text-white">Powering India&apos;s Clean Energy Revolution</h3>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  {STATS.map((stat, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <p className="text-2xl sm:text-3xl font-black text-white">{stat.value}</p>
                      <p className="text-xs text-slate-300 font-medium mt-0.5">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-white/10 text-xs text-slate-400 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>ISO 9001:2015 &bull; IEC Certified Equipment &bull; Pan-India Dispatch</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Contact Team Modal */}
      <ContactTeamModal 
        isOpen={isContactModalOpen} 
        onClose={() => setIsContactModalOpen(false)} 
      />
    </section>
  );
}
