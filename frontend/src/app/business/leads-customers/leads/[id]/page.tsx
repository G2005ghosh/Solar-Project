"use client";

import React, { use, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Mail, Phone, MapPin, Zap, 
  Clock, CheckCircle2, MoreHorizontal, FileText, ArrowRight, Loader2
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LeadProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const leadId = resolvedParams.id;
  const router = useRouter();
  
  const [isConverting, setIsConverting] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleConvert = () => {
    setIsConverting(true);
    setTimeout(() => {
      router.push(`/business/leads-customers/customers/${leadId}`);
    }, 1200);
  };

  // Mock data for the specific lead
  const lead = {
    id: leadId,
    name: "Sarah Connor",
    status: "Qualified",
    email: "sarah.c@skyline.org",
    phone: "+91 98112 34567",
    city: "New Delhi",
    roofArea: "1,200 sq.ft",
    estKw: "6.0 kWp",
    source: "Rooftop Calculator",
    created: "Oct 02, 2026",
    notes: "Customer is highly interested in net-metering benefits and potential subsidies."
  };

  const [timeline, setTimeline] = useState([
    { type: "status", text: "Moved to Qualified", time: "Today, 10:45 AM", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
    { type: "call", text: "Outbound Call - Answered", time: "Today, 10:15 AM", icon: Phone, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10" },
    { type: "email", text: "Sent Quote #QT-1092", time: "Yesterday, 2:30 PM", icon: FileText, color: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-500/10" },
    { type: "system", text: "Lead created via Rooftop Calculator", time: "Oct 02, 2026", icon: Clock, color: "text-slate-500", bg: "bg-slate-100 dark:bg-slate-800" },
  ]);

  const handleLogCall = () => {
    const note = prompt("Enter call notes or outcome (e.g. 'Left voicemail', 'Interested'):");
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
                      <button onClick={() => { alert('Edit clicked'); setIsMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50">Edit Profile</button>
                      <button onClick={() => { alert('Reassign clicked'); setIsMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50">Reassign Owner</button>
                      <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>
                      <button onClick={() => { alert('Delete clicked'); setIsMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10">Delete Lead</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <button 
              onClick={handleConvert}
              disabled={isConverting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold transition-all shadow-lg shadow-blue-500/25 disabled:opacity-75"
            >
              {isConverting ? (
                <>Converting... <Loader2 className="w-4 h-4 animate-spin" /></>
              ) : (
                <>Convert to Customer <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Details */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Contact Card */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Contact Info</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Email Address</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{lead.email}</p>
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

            {/* Requirement Card */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Requirements</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30">
                  <Zap className="w-6 h-6 text-blue-600 mb-2" />
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Est. Capacity</p>
                  <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{lead.estKw}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <MapPin className="w-6 h-6 text-slate-500 mb-2" />
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Roof Area</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{lead.roofArea}</p>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Notes</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{lead.notes}</p>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Activity Timeline */}
          <div className="lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800 h-full">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Activity Timeline</h3>
                <button className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">Log Activity</button>
              </div>

              <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-4 space-y-8 pb-4">
                {timeline.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div key={idx} className="relative pl-8">
                      <div className={`absolute -left-[17px] top-1 w-8 h-8 rounded-full border-4 border-white dark:border-slate-900 ${item.bg} flex items-center justify-center`}>
                        <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{item.text}</p>
                        <p className="text-sm font-medium text-slate-500 mt-1">{item.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Actions inside timeline */}
              <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 flex gap-4">
                <button 
                  onClick={handleLogCall}
                  className="flex-1 py-3.5 rounded-2xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 font-bold hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors flex items-center justify-center gap-2"
                >
                  <Phone className="w-5 h-5" /> Log Call
                </button>
                <a 
                  href={`mailto:${lead.email}`}
                  className="flex-1 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Mail className="w-5 h-5" /> Send Email
                </a>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}
