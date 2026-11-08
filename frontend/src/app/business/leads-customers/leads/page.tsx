"use client";

import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Plus, Phone, Mail, MapPin, 
  Download, ChevronDown, UserPlus, Zap, Smartphone, Tablet, Globe, Monitor, Calendar, Trash2
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type LeadStatus = "New inquiry" | "Contacted" | "Qualified" | "On hold" | "Lost" | "Converted";

interface CustomerApiRecord {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  city?: string;
  state?: string;
  address?: string;
  property_type?: string;
  lead_status?: string;
  source?: string;
  device?: string;
  browser?: string;
  os?: string;
  referrer_url?: string;
  landing_page?: string;
  survey_slot?: string;
  survey_date?: string;
  notes?: string;
  project_count?: string | number;
  created_at?: string;
  monthly_kwh?: number;
  desired_kw?: number;
  roof_area_sqft?: number;
  roof_type?: string;
}

interface LeadItem {
  id: string;
  dbId?: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  roofArea: string;
  estKw: string;
  status: LeadStatus;
  source: string;
  device?: string;
  browser?: string;
  os?: string;
  referrer?: string;
  landingPage?: string;
  surveySlot?: string | null;
  surveyDate?: string | null;
  notes?: string | null;
  date: string;
  timeAgo?: string;
}

export default function LeadsPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<'pipeline' | 'list'>('pipeline');
  const [topTab, setTopTab] = useState<'Pipeline' | 'All customers'>('Pipeline');
  const [searchQuery, setSearchQuery] = useState("");

  const [leads, setLeads] = useState<LeadItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    async function loadCustomers() {
      try {
        const customers = await api.get<CustomerApiRecord[]>('/business/customers');
        if (isMounted && Array.isArray(customers) && customers.length > 0) {
          const mapped: LeadItem[] = customers.map((c: CustomerApiRecord, i: number) => {
            const loc = c.address || (c.city ? (c.state ? `${c.city}, ${c.state}` : c.city) : "Location pending");
            const phone = c.phone || (c.email ? "Contact via email" : "No phone provided");

            const validStages: LeadStatus[] = ["New inquiry", "Contacted", "Qualified", "On hold", "Lost", "Converted"];
            const sessionConverted = sessionStorage.getItem(`apnasolar_converted_${c.id}`) === 'true';
            let leadStage: LeadStatus = "New inquiry";
            if (sessionConverted) {
              leadStage = "Converted";
            } else if (c.lead_status && validStages.includes(c.lead_status as LeadStatus)) {
              leadStage = c.lead_status as LeadStatus;
            }

            const isConverted = leadStage === "Converted";
            const device = c.device || "Desktop";
            const browser = c.browser || "Chrome";
            const os = c.os || "Windows";
            const source = c.source || "Website Survey Form";

            return {
              id: c.id ? `LD-${c.id.substring(0, 6).toUpperCase()}` : `LD-${100 + i}`,
              dbId: c.id,
              name: c.name || "Registered Prospect",
              email: c.email || "No email on record",
              phone: phone,
              city: loc,
              roofArea: c.roof_area_sqft
                ? `${c.roof_area_sqft} sq.ft${c.roof_type ? ` · ${c.roof_type}` : ""}`
                : (c.property_type ? `${c.property_type} rooftop` : "Roof details pending"),
              estKw: c.desired_kw
                ? `${c.desired_kw} kW`
                : (c.monthly_kwh ? `${c.monthly_kwh} kWh/mo` : "Capacity on survey"),
              status: leadStage,
              source: source,
              device: device,
              browser: browser,
              os: os,
              referrer: c.referrer_url || "Direct Website Visit",
              landingPage: c.landing_page || "/book-survey",
              surveySlot: c.survey_slot || null,
              surveyDate: c.survey_date || null,
              notes: c.notes || null,
              date: c.created_at ? new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }) : "Recent",
              timeAgo: c.created_at ? new Date(c.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : ""
            };
          });
          setLeads(mapped);
          sessionStorage.setItem("apnasolar_leads", JSON.stringify(mapped));
          return;
        }
      } catch (err) {
        console.warn('Backend customers query failed:', err);
      }

      // If backend has no registered customers yet, initialize clean state
      if (isMounted) {
        const cached = sessionStorage.getItem("apnasolar_leads");
        if (cached) {
          try { setLeads(JSON.parse(cached)); } catch { setLeads([]); }
        } else {
          setLeads([]);
        }
      }
    }

    loadCustomers();
    return () => { isMounted = false; };
  }, []);

  const columns: LeadStatus[] = ["New inquiry", "Contacted", "Qualified", "On hold", "Lost", "Converted"];

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  
  // New Filter States
  const [ownerFilter, setOwnerFilter] = useState('All owners');
  const [stageFilter, setStageFilter] = useState('All stages');
  const [followupFilter, setFollowupFilter] = useState('All follow-ups');

  // Stats calculation
  const stats = {
    open: leads.filter(l => !["Lost", "Converted"].includes(l.status)).length,
    qualified: leads.filter(l => l.status === "Qualified").length,
    converted: leads.filter(l => l.status === "Converted").length,
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedLeadId(id);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => {
      const el = document.getElementById(id);
      if(el) el.style.opacity = '0.5';
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent, id: string) => {
    setDraggedLeadId(null);
    const el = document.getElementById(id);
    if(el) el.style.opacity = '1';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, newStatus: LeadStatus) => {
    e.preventDefault();
    if (!draggedLeadId) return;

    setLeads(prev => prev.map(lead => 
      lead.id === draggedLeadId ? { ...lead, status: newStatus } : lead
    ));
    setDraggedLeadId(null);
  };

  const handleQuickLead = () => {
    const newLead = {
      id: `LD-0${Math.floor(Math.random() * 100) + 10}`,
      name: "New Prospect",
      email: "new@prospect.com",
      phone: "+91 99000 00000",
      city: "Unknown",
      roofArea: "N/A",
      estKw: "0.0 kWp",
      status: "New inquiry" as LeadStatus,
      source: "Quick Add",
      date: "Just now"
    };
    setLeads(prev => [newLead, ...prev]);
  };

  const handleDeleteLead = async (e: React.MouseEvent, leadId: string, leadDbId?: string) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this lead inquiry?")) return;

    // 1. Immediately remove from local state
    setLeads(prev => prev.filter(l => l.id !== leadId && l.dbId !== leadId && l.dbId !== leadDbId));

    // 2. Remove from sessionStorage
    try {
      const cached = sessionStorage.getItem("apnasolar_leads");
      if (cached) {
        const list = JSON.parse(cached);
        const updated = list.filter((l: LeadItem) => l.id !== leadId && l.dbId !== leadId && l.dbId !== leadDbId);
        sessionStorage.setItem("apnasolar_leads", JSON.stringify(updated));
      }
    } catch (err) {
      console.warn("Storage delete err:", err);
    }

    // 3. Send delete call to backend database
    const targetId = leadDbId || leadId;
    try {
      await api.delete(`/business/leads/${targetId}`);
    } catch {
      // Fallback try customer endpoint
      try {
        await api.delete(`/business/customers/${targetId}`);
      } catch (err) {
        console.warn("Backend delete note:", err);
      }
    }
  };


  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleQuickLead(); 
    setIsAddModalOpen(false);
  };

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

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          lead.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          lead.phone.includes(searchQuery);
    
    const matchesStage = stageFilter === 'All stages' || lead.status === stageFilter;
    
    return matchesSearch && matchesStage;
  });

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      
      {/* Top Tabs (Above main card) */}
      <div className="flex items-center gap-6 mb-4 px-2">
        <button 
          onClick={() => { setTopTab('Pipeline'); setViewMode('pipeline'); }}
          className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all shadow-sm ${
            topTab === 'Pipeline' 
              ? 'bg-blue-600 text-white dark:bg-blue-500' 
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/50'
          }`}
        >
          Pipeline
        </button>
        <button 
          onClick={() => { setTopTab('All customers'); setViewMode('list'); }}
          className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all shadow-sm ${
            topTab === 'All customers' 
              ? 'bg-blue-600 text-white dark:bg-blue-500' 
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/50'
          }`}
        >
          All customers
        </button>
        <Link 
          href="/business/leads-customers/sources"
          className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all shadow-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/50"
        >
          Sources Analytics
        </Link>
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
              <Link href="/business/leads-customers/import" className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all font-semibold text-sm border border-slate-200 dark:border-slate-700">
                <Download className="w-4 h-4" /> Import PM workbook
              </Link>
              <button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all font-semibold text-sm">
                <Plus className="w-4 h-4" /> Add lead
              </button>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Open pipeline</span>
              <span className="text-2xl font-bold text-blue-700 dark:text-blue-400">{stats.open}</span>
            </div>
            <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/30">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Qualified</span>
              <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">{stats.qualified}</span>
            </div>
            <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Follow-up due</span>
              <span className="text-2xl font-bold text-amber-700 dark:text-amber-400">0</span>
            </div>
            <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/30">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Converted</span>
              <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{stats.converted}</span>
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

              {/* Owner Filter */}
              <div className="relative min-w-[140px]">
                <select 
                  value={ownerFilter} 
                  onChange={(e) => setOwnerFilter(e.target.value)} 
                  className="w-full appearance-none flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                >
                  <option value="All owners">All owners</option>
                  <option value="Me">Me</option>
                  <option value="Team A">Team A</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Stage Filter */}
              <div className="relative min-w-[140px]">
                <select 
                  value={stageFilter} 
                  onChange={(e) => setStageFilter(e.target.value)} 
                  className="w-full appearance-none flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                >
                  <option value="All stages">All stages</option>
                  {columns.map(col => <option key={col} value={col}>{col}</option>)}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Follow-up Filter */}
              <div className="relative min-w-[140px]">
                <select 
                  value={followupFilter} 
                  onChange={(e) => setFollowupFilter(e.target.value)} 
                  className="w-full appearance-none flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                >
                  <option value="All follow-ups">All follow-ups</option>
                  <option value="Due today">Due today</option>
                  <option value="Overdue">Overdue</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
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
                  <div 
                    key={col} 
                    className="w-[280px] shrink-0 flex flex-col gap-4 min-h-[400px]"
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, col)}
                  >
                    <div className="flex items-center justify-between px-1">
                      <h3 className="font-semibold text-slate-800 dark:text-white text-sm">{col}</h3>
                      <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400">
                        {colLeads.length}
                      </span>
                    </div>

                    {colLeads.length === 0 ? (
                      <div className="py-8 text-center text-sm font-medium text-slate-400 dark:text-slate-500 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl h-full flex items-center justify-center">
                        Drop here
                      </div>
                    ) : (
                      colLeads.map(lead => (
                        <motion.div 
                          layoutId={lead.id}
                          key={lead.id} 
                          id={lead.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, lead.id)}
                          onDragEnd={(e) => handleDragEnd(e as unknown as React.DragEvent, lead.id)}
                          onClick={() => router.push(lead.status === 'Converted' ? `/business/leads-customers/customers/${lead.dbId || lead.id}` : `/business/leads-customers/leads/${lead.dbId || lead.id}`)}
                          className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group relative z-10"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors pr-2">{lead.name}</h4>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1"><Zap className="w-3 h-3"/> {lead.estKw}</span>
                              <button
                                onClick={(e) => handleDeleteLead(e, lead.id, lead.dbId)}
                                title="Delete Lead"
                                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="space-y-1.5 mb-3">
                            <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 gap-2">
                              <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" /> 
                              <span className="truncate">{lead.city}</span>
                            </div>
                            <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 gap-2">
                              <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" /> 
                              <span className="truncate">{lead.phone}</span>
                            </div>
                            {/* Preferred Survey Slot badge if present */}
                            {(lead.surveyDate || lead.surveySlot) && (
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl px-2.5 py-1.5 border border-emerald-200 dark:border-emerald-800/40 mt-1.5">
                                <Calendar className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                <span className="truncate">{lead.surveyDate || 'Date set'}{lead.surveySlot ? ` (${lead.surveySlot})` : ''}</span>
                              </div>
                            )}

                            {/* Device & Traffic Arrival Badge */}
                            <div className="flex items-center justify-between text-[11px] bg-slate-50 dark:bg-slate-900/60 rounded-xl px-2.5 py-1.5 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 mt-2">
                              <div className="flex items-center gap-1.5 font-medium">
                                {lead.device === 'Mobile' ? (
                                  <Smartphone className="w-3 h-3 text-blue-500" />
                                ) : lead.device === 'Tablet' ? (
                                  <Tablet className="w-3 h-3 text-purple-500" />
                                ) : (
                                  <Monitor className="w-3 h-3 text-indigo-500" />
                                )}
                                <span>{lead.device} • {lead.browser}</span>
                              </div>
                              <span className="text-[10px] text-slate-400 font-mono">{lead.timeAgo || lead.date}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                            <Link 
                              href="/business/leads-customers/sources"
                              onClick={(e) => e.stopPropagation()}
                              className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:text-blue-500 transition-colors"
                            >
                              {lead.source}
                            </Link>
                            <span className="text-xs font-medium text-slate-500">{lead.date}</span>
                          </div>
                        </motion.div>
                      ))
                    )}
                    
                    {col === 'New inquiry' && (
                      <button onClick={handleQuickLead} className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-700 dark:text-slate-300 hover:text-blue-600 font-semibold text-sm transition-colors mt-2 border border-dashed border-slate-200 dark:border-slate-700">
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
                        {(lead.surveyDate || lead.surveySlot) && (
                          <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                            <Calendar className="w-3 h-3"/> {lead.surveyDate || 'Date set'}{lead.surveySlot ? ` • ${lead.surveySlot}` : ''}
                          </div>
                        )}
                      </td>
                      <td className="p-5">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(lead.status)}`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="p-5 text-slate-600 dark:text-slate-300 text-xs">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                          <Globe className="w-3 h-3 text-blue-500" /> {lead.source}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                          {lead.device === 'Mobile' ? <Smartphone className="w-3 h-3 text-blue-500" /> : <Monitor className="w-3 h-3 text-slate-400" />}
                          <span>{lead.device} ({lead.browser} / {lead.os})</span>
                        </div>
                      </td>
                      <td className="p-5 text-slate-500 text-xs">{lead.date}</td>
                      <td className="p-5 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <Link href={lead.status === 'Converted' ? `/business/leads-customers/customers/${lead.dbId || lead.id}` : `/business/leads-customers/leads/${lead.dbId || lead.id}`} className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                            View Profile
                          </Link>
                          <button
                            onClick={(e) => handleDeleteLead(e, lead.id, lead.dbId)}
                            title="Delete Lead"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>

      {/* Add Lead Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsAddModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Add New Lead</h3>
                <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                  <span className="text-2xl leading-none">&times;</span>
                </button>
              </div>
              <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Prospect Name</label>
                  <input required type="text" placeholder="John Doe" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Phone</label>
                    <input required type="text" placeholder="+91 99000 00000" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">City</label>
                    <input required type="text" placeholder="Mumbai" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white" />
                  </div>
                </div>
                <div className="pt-4 flex items-center justify-end gap-3">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-500/25 transition-all">
                    Create Lead
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
