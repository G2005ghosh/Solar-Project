"use client";

import React from "react";
import Link from "next/link";
import { Search, Plus, Download, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BusinessHeader() {
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-4 flex-1">
        {/* Search Bar */}
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search leads, quotations, projects..." 
            className="w-full bg-slate-100/70 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-sm rounded-full pl-10 pr-10 py-2.5 transition-all outline-none text-slate-700 placeholder:text-slate-400 font-medium"
          />
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded text-center">
            /
          </div>
        </div>

        {/* New Lead Button */}
        <Link href="/business/leads-customers">
          <Button className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-full gap-2 font-bold text-sm px-5 py-2 shadow-md shadow-blue-500/20 transition-all hover:-translate-y-0.5 shrink-0">
            <Plus className="w-4 h-4" /> New lead
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-5 ml-4 shrink-0">
        {/* Company Name */}
        <div className="hidden lg:block text-sm font-semibold text-slate-700 tracking-tight">
          Nectar Urja Private Limited
        </div>

        {/* Download App Button */}
        <Button variant="outline" className="hidden md:flex bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 rounded-full gap-2 font-bold text-sm px-4 h-9 shadow-sm">
          <Download className="w-4 h-4" /> Download app
        </Button>

        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full"></span>
        </button>

        {/* Divider */}
        <div className="w-px h-8 bg-slate-200 hidden sm:block"></div>

        {/* Profile */}
        <button className="flex items-center gap-3 text-left group">
          <div className="w-10 h-10 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
            NU
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-bold text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">Nectar Urja</div>
            <div className="text-[11px] font-semibold text-slate-500">Owner</div>
          </div>
        </button>
      </div>
    </header>
  );
}
