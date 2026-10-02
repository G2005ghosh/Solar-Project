"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  Search, Plus, Phone, Mail, MapPin, 
  Download, ChevronDown, UserPlus, Zap
} from "lucide-react";

type LeadStatus = "New inquiry" | "Contacted" | "Qualified" | "On hold" | "Lost" | "Converted";

export default function LeadsPage() {
  const [viewMode, setViewMode] = useState<'pipeline' | 'list'>('pipeline');
  const [topTab, setTopTab] = useState<'Pipeline' | 'All customers'>('Pipeline');
  const [searchQuery, setSearchQuery] = useState("");

  const leads = [
    { 
      id: "LD-081", name: "Sarah Connor", email: "sarah.c@skyline.org", phone: "+91 98112 34567", city: "New Delhi", roofArea: "1,200 sq.ft", estKw: "6.0 kWp",
      status: "New inquiry" as LeadStatus, source: "Rooftop Calculator", date: "Oct 02" 
    },
    { 
      id: "LD-080", name: "Dr. Arvind Gupta", email: "dr.gupta@medclinic.in", phone: "+91 98450 12389", city: "Gurugram", roofArea: "2,500 sq.ft", estKw: "12.5 kWp",
      status: "Contacted" as LeadStatus, source: "Direct Referral", date: "Oct 01" 
    },
    { 
      id: "LD-079", name: "Sunrise Cold Storage", email: "ops@sunrisecold.com", phone: "+91 99230 45678", city: "Noida Sector 62", roofArea: "8,000 sq.ft", estKw: "40.0 kWp",
      status: "Qualified" as LeadStatus, source: "Commercial Inbound", date: "Sep 29" 
    },
    { 
      id: "LD-078", name: "Michael Scott", email: "m.scott@dunder.com", phone: "+91 97110 99887", city: "Faridabad", roofArea: "800 sq.ft", estKw: "3.5 kWp",
      status: "Lost" as LeadStatus, source: "Organic Search", date: "Sep 28" 
    },
  ];

  const columns: LeadStatus[] = ["New inquiry", "Contacted", "Qualified", "On hold", "Lost", "Converted"];

  const getStatusColor = (status: LeadStatus) => {
    switch(status) {
      case "New inquiry": return "text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-500/10 dark:border-blue-500/20";
      case "Contacted": return "text-indigo-600 bg-indigo-50 border-indigo-200 dark:bg-indigo-500/10 dark:border-indigo-500/20";
      case "Qualified": return "text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20";
      case "On hold": return "text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20";
      case "Lost": return "text-slate-600 bg-slate-100 border-slate-200 dark:bg-slate-500/10 dark:border-slate-500/20";
      case "Converted": return "text-teal-600 bg-teal-50 border-teal-200 dark:bg-teal-500/10 dark:border-teal-500/20";
      default: return "text-slate-600 bg-slate-100 border-slate-200";
    }
  };

  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    lead.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.phone.includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      
      {/* Top Tabs (Above main card) */}
      <div className="flex items-center gap-6 mb-4 px-2">
        <button 
          onClick={() => setTopTab('Pipeline')}
          className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all shadow-sm ${
            topTab === 'Pipeline' 
              ? 'bg-blue-600 text-white dark:bg-blue-500' 
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/50'
          }`}
        >
          Pipeline
        </button>
        <button 
          onClick={() => setTopTab('All customers')}
          className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all shadow-sm ${
            topTab === 'All customers' 
              ? 'bg-blue-600 text-white dark:bg-blue-500' 
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/50'
          }`}
        >
          All customers
        </button>
      </div>

      <div className="space-y-4">
        {/* Header Card */}
        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">Leads & CRM</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Customers, opportunities and next actions.</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center hover:bg-blue-100 transition-colors">
                <UserPlus className="w-5 h-5" />
              </button>
              <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all font-semibold text-sm border border-slate-200 dark:border-slate-700">
                <Download className="w-4 h-4" /> Import PM workbook
              </button>
              <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all font-semibold text-sm">
                <Plus className="w-4 h-4" /> Add lead
              </button>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Open pipeline</span>
              <span className="text-2xl font-bold text-blue-700 dark:text-blue-400">1</span>
            </div>
            <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/30">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Qualified</span>
              <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">1</span>
            </div>
            <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Follow-up due</span>
              <span className="text-2xl font-bold text-amber-700 dark:text-amber-400">0</span>
            </div>
            <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/30">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Converted</span>
              <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">0</span>
            </div>
          </div>
        </div>

        {/* Workspace Card (Filters + Content) */}
        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800 min-h-[500px]">
          
          {/* Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Customer, phone or location" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none text-sm focus:ring-2 focus:ring-blue-500/20 transition-all dark:text-white"
                />
              </div>

              {['All owners', 'All stages', 'All follow-ups'].map((filter) => (
                <button key={filter} className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm font-medium min-w-[140px]">
                  {filter} <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>
              ))}
            </div>

            <div className="flex items-center bg-slate-50 dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700">
              <button 
                onClick={() => setViewMode('pipeline')}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${
                  viewMode === 'pipeline' 
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                Pipeline
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${
                  viewMode === 'list' 
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                List
              </button>
            </div>
          </div>

          {/* Content Area */}
          {viewMode === 'pipeline' ? (
            <div className="flex overflow-x-auto pb-4 gap-6 hide-scrollbar items-start min-h-[400px]">
              {columns.map(col => {
                const colLeads = filteredLeads.filter(l => l.status === col);
                return (
                  <div key={col} className="w-[280px] shrink-0 flex flex-col gap-4">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="font-semibold text-slate-800 dark:text-white text-sm">{col}</h3>
                      <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400">
                        {colLeads.length}
                      </span>
                    </div>

                    {colLeads.length === 0 ? (
                      <div className="py-8 text-center text-sm font-medium text-slate-400 dark:text-slate-500">
                        No leads in this stage
                      </div>
                    ) : (
                      colLeads.map(lead => (
                        <motion.div 
                          layoutId={lead.id}
                          key={lead.id} 
                          className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700 cursor-pointer hover:shadow-md transition-shadow group"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">{lead.name}</h4>
                            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1"><Zap className="w-3 h-3"/> {lead.estKw}</span>
                          </div>
                          <div className="space-y-1.5 mb-3">
                            <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 gap-2">
                              <MapPin className="w-3.5 h-3.5" /> {lead.city}
                            </div>
                            <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 gap-2">
                              <Phone className="w-3.5 h-3.5" /> {lead.phone}
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{lead.source}</span>
                            <span className="text-xs font-medium text-slate-500">{lead.date}</span>
                          </div>
                        </motion.div>
                      ))
                    )}
                    
                    {col === 'New inquiry' && (
                      <button className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-700 dark:text-slate-300 hover:text-blue-600 font-semibold text-sm transition-colors mt-2 border border-dashed border-slate-200 dark:border-slate-700">
                        <Plus className="w-4 h-4" /> Quick lead
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                  <tr>
                    <th className="p-5 rounded-tl-2xl">Prospect Name</th>
                    <th className="p-5">Rooftop Specs</th>
                    <th className="p-5">Status</th>
                    <th className="p-5">Inquiry Source</th>
                    <th className="p-5">Created Date</th>
                    <th className="p-5 text-right rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="p-5">
                        <div className="font-bold text-slate-900 dark:text-white">{lead.name}</div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                          <Mail className="w-3 h-3" /> {lead.email}
                          <Phone className="w-3 h-3 ml-2" /> {lead.phone}
                        </div>
                      </td>
                      <td className="p-5">
                        <div className="font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1"><Zap className="w-3.5 h-3.5"/> {lead.estKw}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-1"><MapPin className="w-3 h-3"/> {lead.city} ({lead.roofArea})</div>
                      </td>
                      <td className="p-5">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(lead.status)}`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="p-5 text-slate-600 dark:text-slate-300 font-medium text-xs">{lead.source}</td>
                      <td className="p-5 text-slate-500 text-xs">{lead.date}</td>
                      <td className="p-5 text-right">
                        <button className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">View Profile</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
