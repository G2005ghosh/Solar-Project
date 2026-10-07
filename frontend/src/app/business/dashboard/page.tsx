"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowUpRight, 
  Users, 
  Zap, 
  IndianRupee, 
  TrendingUp, 
  Clock, 
  Plus, 
  Download,
  ArrowRight,
  HardHat,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface TeamMember {
  name: string;
  role: string;
  location: string;
  status: string;
  color: string;
}

export default function BusinessDashboard() {
  const [activeTeams, setActiveTeams] = useState<TeamMember[]>([]);

  useEffect(() => {
    // Execute asynchronously to prevent 'cascading render' synchronous setState warnings
    Promise.resolve().then(() => {
      const saved = localStorage.getItem("solarx_field_team");
      if (saved) {
        setActiveTeams(JSON.parse(saved));
      } else {
        setActiveTeams([
          { name: "Rajesh Kumar", role: "Certified Surveyor Lead", location: "Sector 8 (John Doe Site)", status: "On Site Survey", color: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
          { name: "Aakash Verma", role: "Master Solar Electrician", location: "Apex Agro Mill (Phase 2)", status: "In Transit", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
          { name: "Sunil Rawat", role: "Structure Specialist", location: "Central Warehouse (Noida)", status: "Available", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
        ]);
      }
    });
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 pb-16 font-sans">
      {/* Modern Greeting & Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Enterprise Operations Command Center
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Executive Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Real-time pipeline analytics, revenue metrics, and field deployment status.</p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl gap-2 font-semibold text-xs shadow-sm">
            <Download className="w-4 h-4" /> Export Operations Report
          </Button>
          <Link href="/business/quotations/new">
            <Button className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-full gap-2 font-semibold text-sm px-6 py-2 shadow-md shadow-blue-500/20">
              <Plus className="w-4 h-4" /> Create Proposal
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Highlight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <IndianRupee className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> +24.8% YoY
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Pipeline Revenue</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">₹42,85,000</div>
            <p className="text-xs text-slate-500 mt-2">₹18.4L collected in October advances</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <Zap className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                18 Ongoing
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active EPC Projects</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">114.5 <span className="text-sm font-semibold text-slate-500">kWp</span></div>
            <p className="text-xs text-slate-500 mt-2">6 ready for DISCOM meter sync</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold">
                <Users className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-700">
                +42 this week
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Qualified Inbound Leads</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">284</div>
            <p className="text-xs text-slate-500 mt-2">High conversion from Solar Calculator</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <TrendingUp className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">
                32.4% Win Rate
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Proposal Close Rate</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">3.8x</div>
            <p className="text-xs text-slate-500 mt-2">Avg. 6 days from survey to quote</p>
          </CardContent>
        </Card>
      </div>

      {/* Installations Table & Field Team Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-white border-slate-200/80 rounded-3xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Recent Customer Installations</h3>
              <p className="text-xs text-slate-500">Live operational status across residential & commercial clients</p>
            </div>
            <Link href="/business/projects">
              <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 text-xs font-bold gap-1 rounded-xl">
                View All Projects <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Customer / Site</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Current Stage</th>
                  <th className="px-4 py-3">Contract Value</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { name: "John Doe", addr: "Plot 42, Sector 8", size: "6.5 kWp", status: "Survey Scheduled", color: "bg-blue-50 text-blue-700 border-blue-200", val: "₹3,45,000" },
                  { name: "Apex Agro Mill", addr: "Industrial Area Phase 2", size: "24.0 kWp", status: "Design Finalized", color: "bg-indigo-50 text-indigo-700 border-indigo-200", val: "₹11,80,000" },
                  { name: "Priya Sharma", addr: "Green Park Villa", size: "5.0 kWp", status: "Under Review", color: "bg-amber-50 text-amber-700 border-amber-200", val: "₹2,80,000" },
                  { name: "Dr. K. Mehta", addr: "South Extension Block B", size: "10.0 kWp", status: "Commissioning", color: "bg-emerald-50 text-emerald-700 border-emerald-200", val: "₹5,20,000" },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-slate-900">
                      <div>{row.name}</div>
                      <div className="text-xs text-slate-400 font-normal">{row.addr}</div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700">{row.size}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${row.color}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900">{row.val}</td>
                    <td className="px-4 py-3.5 text-right">
                      <Link href={`/business/projects/PRJ-00${i + 1}`}>
                        <Button variant="outline" size="sm" className="h-7 text-xs rounded-lg border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200">
                          Manage
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Live Field Team Operations */}
        <Card className="bg-white border-slate-200/80 rounded-3xl shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Active Field Crews</h3>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                {activeTeams.filter(t => t.status !== "Available").length} Teams Deployed
              </span>
            </div>

            <div className="space-y-4">
              {activeTeams.slice(0, 4).map((crew, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-xl ${crew.color} flex items-center justify-center font-bold shrink-0`}>
                    <HardHat className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <h4 className="text-sm font-bold text-slate-900">{crew.name}</h4>
                      <span className="text-[11px] text-blue-600 font-semibold">{crew.role}</span>
                    </div>
                    <p className="text-xs text-slate-600 truncate mt-0.5">{crew.location}</p>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-1">
                      <Clock className="w-3 h-3" /> {crew.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4">
            <Link href="/business/field-team">
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm">
                Open Field Dispatch Map
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
