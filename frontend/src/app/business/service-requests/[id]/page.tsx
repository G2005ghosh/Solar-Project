"use client";

import React, { use, useState, useRef } from "react";
import { motion } from "framer-motion";
import { 
  ArrowLeft, Download, Edit, CheckCircle2, User, MapPin, 
  Wrench, PhoneCall, AlertTriangle, Calendar, FileText, Camera
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ServiceRequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const ticketId = decodeURIComponent(resolvedParams.id);
  
  const [isExporting, setIsExporting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploaded, setIsUploaded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportPDF = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      window.print();
    }, 1000);
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setIsUploading(true);
      setTimeout(() => {
        setIsUploading(false);
        setIsUploaded(true);
      }, 1500);
    }
  };

  // Mock static data for the specific ticket
  const ticket = {
    id: ticketId,
    customerName: "Alice Johnson",
    address: "123 Sunny Ln, Austin, TX",
    phone: "(512) 555-0198",
    systemType: "8.4 kW Residential",
    priority: "High",
    status: "In Progress",
    date: "Oct 1, 2026",
    issue: "Inverter offline for 24h",
    notes: "Customer reported red light on inverter. No production since yesterday.",
    assignedTech: "Michael Davis",
    history: [
      { time: "Oct 1, 09:30 AM", event: "Ticket created by system." },
      { time: "Oct 1, 10:15 AM", event: "Assigned to tech: Michael Davis." },
      { time: "Oct 2, 08:00 AM", event: "Tech arrived on site. Status changed to In Progress." }
    ]
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-8">
        <Link href="/business/service-requests" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Service Requests
        </Link>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                Ticket Details
              </h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/50">
                <Wrench className="w-3.5 h-3.5" />
                {ticket.status}
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              ID: {ticket.id} &bull; Created on {ticket.date}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => router.push("/business/service-requests/new")}
              className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm transition-colors flex items-center gap-2"
            >
              <Edit className="w-4 h-4" /> Edit
            </button>
            <button 
              onClick={handleExportPDF}
              disabled={isExporting}
              className="px-5 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed min-w-[140px] justify-center"
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Generating...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" /> Export PDF
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column: Details */}
        <div className="md:col-span-2 space-y-6">
          
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Customer & Site</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Name</p>
                <p className="text-slate-900 dark:text-white font-semibold">{ticket.customerName}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Phone</p>
                <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold">
                  <PhoneCall className="w-4 h-4 text-slate-400" /> {ticket.phone}
                </div>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Site Address</p>
                <div className="flex items-start gap-2 text-slate-900 dark:text-white font-semibold">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  {ticket.address}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-500 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Issue Overview</h3>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">System Details</p>
                  <p className="text-slate-900 dark:text-white font-semibold">{ticket.systemType}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Priority</p>
                  <p className="text-red-500 font-bold">{ticket.priority}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Reported Issue</p>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium">
                  {ticket.issue}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Internal Notes</p>
                <div className="bg-amber-50 dark:bg-amber-900/10 p-4 rounded-xl border border-amber-100 dark:border-amber-900/20 text-amber-800 dark:text-amber-200 text-sm font-medium leading-relaxed">
                  {ticket.notes}
                </div>
              </div>
            </div>
          </motion.div>
          
        </div>

        {/* Right Column: Timeline & Field Work */}
        <div className="space-y-6">
          
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-slate-900 dark:bg-black rounded-[32px] p-8 shadow-xl border border-slate-800">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#1C64F2]" /> Field Dispatch
            </h3>
            
            <div className="mb-6">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Assigned Technician</p>
              <div className="flex items-center gap-3 bg-slate-800 p-3 rounded-xl border border-slate-700">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">
                  MD
                </div>
                <div>
                  <p className="text-white font-bold">{ticket.assignedTech}</p>
                  <p className="text-xs text-slate-400">Lead Electrician</p>
                </div>
              </div>
            </div>

            <hr className="border-slate-800 mb-6" />
            
            <h3 className="text-lg font-bold text-white mb-4">Activity Log</h3>
            <div className="space-y-4">
              {ticket.history.map((log, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center mt-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#1C64F2]" />
                    {index !== ticket.history.length - 1 && <div className="w-0.5 h-full bg-slate-800 my-1" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-xs font-bold text-[#1C64F2] mb-1">{log.time}</p>
                    <p className="text-sm font-medium text-slate-300">{log.event}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*" 
            />
            
            <button 
              onClick={handleAttachClick}
              disabled={isUploading || isUploaded}
              className={`mt-4 w-full py-3 rounded-xl font-bold text-sm border transition-all flex items-center justify-center gap-2 ${
                isUploaded 
                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/50 cursor-default" 
                  : "bg-slate-800 hover:bg-slate-700 text-white border-slate-700 disabled:opacity-50"
              }`}
            >
              {isUploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Uploading...
                </>
              ) : isUploaded ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Photo Attached
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" /> Attach Field Photo
                </>
              )}
            </button>

          </motion.div>

        </div>
      </div>
    </div>
  );
}