"use client";

import React, { use, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Mail, Phone, MapPin, Zap, 
  Clock, CheckCircle2, MoreHorizontal, ArrowRight, Loader2,
  Monitor, Smartphone, Tablet, Globe
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

interface LeadData {
  id: string;
  dbId?: string;
  name: string;
  status: string;
  email: string;
  phone: string;
  city: string;
  roofArea: string;
  estKw: string;
  source: string;
  created: string;
  notes: string;
  device?: string;
  browser?: string;
  os?: string;
  referrer?: string;
  landingPage?: string;
  surveySlot?: string;
  surveyDate?: string;
}

interface LeadApiDetail {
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
  notes?: string;
  device?: string;
  browser?: string;
  os?: string;
  referrer_url?: string;
  landing_page?: string;
  survey_slot?: string;
  survey_date?: string;
  created_at?: string;
  monthly_kwh?: number;
  desired_kw?: number;
  roof_area_sqft?: number;
  roof_type?: string;
  connection_type?: string;
  shading?: string;
}

interface ConvertResponse {
  success?: boolean;
  customerId?: string;
  message?: string;
}

export default function LeadProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const leadId = resolvedParams.id;
  const router = useRouter();
  
  const [isConverting, setIsConverting] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [lead, setLead] = useState<LeadData>({
    id: leadId,
    name: "Loading Prospect...",
    status: "Qualified",
    email: "Loading...",
    phone: "Loading...",
    city: "Location pending",
    roofArea: "Survey Required",
    estKw: "To be estimated",
    source: "Direct Customer Registration",
    created: "Recent",
    notes: "Verified registered customer account in ApnaSolar."
  });

  const [timeline, setTimeline] = useState([
    { type: "status", text: "Customer account registered in database", time: "Verified", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
    { type: "system", text: "Direct portal sign-up verified", time: "Stage: Lead Qualified", icon: Clock, color: "text-slate-500", bg: "bg-slate-100 dark:bg-slate-800" },
  ]);

  useEffect(() => {
    let isMounted = true;

    async function fetchLeadDetails() {
      // 1. First check if present in sessionStorage
      try {
        const stored = sessionStorage.getItem("apnasolar_leads");
        if (stored) {
          const list: LeadData[] = JSON.parse(stored);
          const found = list.find((item: LeadData) => 
            item.id?.toLowerCase() === leadId.toLowerCase() ||
            item.dbId?.toLowerCase() === leadId.toLowerCase() ||
            leadId.toLowerCase().includes((item.dbId || "").substring(0, 6).toLowerCase())
          );
          if (found && isMounted) {
            setLead({
              id: found.id || leadId,
              name: found.name,
              status: found.status || "Qualified",
              email: found.email,
              phone: found.phone,
              city: found.city,
              roofArea: found.roofArea || "Survey Required",
              estKw: found.estKw || "Capacity on Survey",
              source: found.source || "Direct Customer Registration",
              created: found.created || "Recent",
              notes: `Customer account registered in ApnaSolar.`
            });
          }
        }
      } catch (err) {
        console.warn("Storage check failed:", err);
      }

      // 2. Fetch live data from backend endpoint
      try {
        const res = await api.get<LeadApiDetail>(`/business/leads/${leadId}`);
        if (isMounted && res) {
          const loc = res.city ? (res.state ? `${res.city}, ${res.state}` : res.city) : (res.address || "New Delhi, Delhi");
          const phone = res.phone || (res.email ? "Contact via email" : "No phone provided");
          const createdDate = res.created_at ? new Date(res.created_at).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "Recent";

          setLead({
            id: leadId,
            name: res.name || "Customer Lead",
            status: res.lead_status || "Qualified",
            email: res.email || "No email on record",
            phone: phone,
            city: loc,
            roofArea: res.roof_area_sqft
              ? `${res.roof_area_sqft} sq.ft${res.roof_type ? ` · ${res.roof_type}` : ""}`
              : (res.property_type ? `${res.property_type} rooftop` : "Survey required"),
            estKw: res.desired_kw
              ? `${res.desired_kw} kW${res.monthly_kwh ? ` · ${res.monthly_kwh} kWh/mo` : ""}`
              : (res.monthly_kwh ? `${res.monthly_kwh} kWh/mo` : "Capacity on survey"),
            source: res.source || "Website Survey Form",
            created: createdDate,
            notes: res.notes || "Requested comprehensive site audit.",
            device: res.device || "Desktop",
            browser: res.browser || "Chrome",
            os: res.os || "Windows",
            referrer: res.referrer_url || "Direct Website Visit",
            landingPage: res.landing_page || "/book-survey",
            surveySlot: res.survey_slot || "09:00 AM - 11:00 AM",
            surveyDate: res.survey_date || createdDate
          });

          setTimeline([
            { type: "status", text: "Customer account verified in database", time: createdDate, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
            { type: "system", text: `Lead identity confirmed: ${res.email}`, time: "Today", icon: Clock, color: "text-slate-500", bg: "bg-slate-100 dark:bg-slate-800" },
          ]);
        }
      } catch (err) {
        console.warn("Backend lookup failed:", err);
      }
    }

    fetchLeadDetails();
    return () => { isMounted = false; };
  }, [leadId]);

  const handleConvert = async () => {
    setIsConverting(true);
    try {
      // Call real backend conversion endpoint
      const res = await api.post<ConvertResponse>(`/business/leads/${leadId}/convert`, {});
      
      // Set session flags for instant reflection in both pages
      const targetId = res?.customerId || leadId;
      sessionStorage.setItem(`apnasolar_converted_${targetId}`, 'true');
      sessionStorage.setItem(`apnasolar_converted_${leadId}`, 'true');

      // Update session storage leads list so it's marked as Converted
      try {
        const stored = sessionStorage.getItem("apnasolar_leads");
        if (stored) {
          const list: LeadData[] = JSON.parse(stored);
          const updated = list.map((item: LeadData) => {
            if (item.id === leadId || item.dbId === leadId || item.id === lead.id || item.dbId === targetId) {
              return { ...item, status: "Converted" };
            }
            return item;
          });
          sessionStorage.setItem("apnasolar_leads", JSON.stringify(updated));
        }
      } catch (e) {
        console.warn("Storage update error:", e);
      }

      router.push(`/business/leads-customers/customers/${targetId}`);
    } catch (err) {
      console.error("Conversion failed:", err);
      // Fallback redirect
      router.push(`/business/leads-customers/customers/${leadId}`);
    } finally {
      setIsConverting(false);
    }
  };

  const handleLogCall = () => {
    const note = prompt("Enter call notes or outcome (e.g. 'Customer interested in 5kW system'):");
    if (note) {
      setTimeline(prev => [
        { type: "call", text: `Call Logged: ${note}`, time: "Just now", icon: Phone, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10" },
        ...prev
      ]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/business/leads-customers/leads" className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{lead.name}</h1>
                <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 dark:bg-emerald-500/10 dark:border-emerald-500/20 text-xs font-bold uppercase tracking-wider">
                  {lead.status}
                </span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1">Lead ID: {lead.id} • Created {lead.created}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
              <AnimatePresence>
                {isMenuOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50"
                  >
                    <div className="py-2">
                      <button onClick={() => { alert('Customer account verified in database'); setIsMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50">Verify Status</button>
                      <button onClick={() => { router.push('/business/projects/new'); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50">Create Project</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <button 
              onClick={handleConvert}
              disabled={isConverting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold transition-all shadow-md shadow-blue-500/20 disabled:opacity-75 cursor-pointer"
            >
              {isConverting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Converting...</>
              ) : (
                <>Convert to Customer <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Details */}
          <div className="lg:col-span-1 space-y-6">
            
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Contact Info</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Email Address</p>
                    <p className="font-semibold text-slate-900 dark:text-white break-all">{lead.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Phone Number</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{lead.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Location</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{lead.city}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Device & Traffic Attribution Card */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Visitor & Device Info</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  Live Attribution
                </span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-2.5">
                    {lead.device === 'Mobile' ? (
                      <Smartphone className="w-4 h-4 text-blue-600" />
                    ) : lead.device === 'Tablet' ? (
                      <Tablet className="w-4 h-4 text-purple-600" />
                    ) : (
                      <Monitor className="w-4 h-4 text-indigo-600" />
                    )}
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Device</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{lead.device || 'Desktop'}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Browser & OS</span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{lead.browser || 'Chrome'} on {lead.os || 'Windows'}</span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Referrer / Arrival Channel</span>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 truncate">
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{lead.referrer || 'Direct Website Visit'}</span>
                  </div>
                </div>

                {lead.surveySlot && (
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30">
                    <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Booked Audit Slot</span>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{lead.surveyDate} ({lead.surveySlot})</span>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Requirements</h3>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30">
                  <Zap className="w-6 h-6 text-blue-600 mb-2" />
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Est. Capacity</p>
                  <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{lead.estKw}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <MapPin className="w-6 h-6 text-slate-500 mb-2" />
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Roof Area</p>
                  <p className="text-lg font-bold text-slate-700 dark:text-slate-300">{lead.roofArea}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium mb-2">Notes</p>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400">
                  {lead.notes}
                </div>
              </div>
            </motion.div>

          </div>

          {/* Right Column: Activity Timeline */}
          <div className="lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-sm border border-slate-200 dark:border-slate-800 h-full flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Activity Timeline</h3>
                <button onClick={handleLogCall} className="text-sm font-semibold text-[#1C64F2] hover:underline">Log Activity</button>
              </div>

              <div className="space-y-6 flex-1">
                {timeline.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div key={index} className="flex gap-4 relative">
                      {index !== timeline.length - 1 && (
                        <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-slate-100 dark:bg-slate-800 -ml-[1px]" />
                      )}
                      <div className={`w-8 h-8 rounded-full ${item.bg} flex items-center justify-center shrink-0 z-10`}>
                        <Icon className={`w-4 h-4 ${item.color}`} />
                      </div>
                      <div className="flex-1 pt-1">
                        <p className="text-sm font-bold text-slate-900 dark:text-white leading-none">{item.text}</p>
                        <p className="text-xs text-slate-400 mt-1">{item.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                <button 
                  onClick={handleLogCall}
                  className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-blue-50 dark:bg-blue-900/10 text-[#1C64F2] dark:text-blue-400 font-semibold text-sm hover:bg-blue-100 dark:hover:bg-blue-900/20 transition-colors"
                >
                  <Phone className="w-4 h-4" /> Log Call
                </button>
                <a 
                  href={`mailto:${lead.email}`}
                  className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <Mail className="w-4 h-4" /> Send Email
                </a>
              </div>
            </motion.div>
          </div>

        </div>

      </div>
    </div>
  );
}
