"use client";

import React, { use, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Download, Send, Edit, CheckCircle2, User, MapPin, Sun, Zap, DollarSign } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function QuotationDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const quoteId = decodeURIComponent(resolvedParams.id);
  const router = useRouter();
  
  const [isResending, setIsResending] = useState(false);

  const handleEdit = () => {
    router.push("/business/quotations/new");
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  const handleResend = () => {
    setIsResending(true);
    setTimeout(() => {
      setIsResending(false);
      // Optional: Add a simple toast/notification here if you have a toast library. 
      // For now, the button will just show a loading state and revert back.
    }, 1500);
  };

  // Simulated static data for the specific quote
  const quote = {
    id: quoteId,
    customerName: "Alice Johnson",
    address: "123 Solar Way, Sunnyville, CA 90210",
    systemSize: "10 kW",
    panelType: "Monocrystalline PERC (400W)",
    inverterType: "String Inverter with Optimizers",
    batteryAdded: "Yes - 10kWh Storage",
    status: "Sent",
    date: "Oct 4, 2026",
    financials: {
      grossCost: "$25,000",
      batteryCost: "$8,500",
      totalGross: "$33,500",
      subsidy: "-$10,050",
      netCost: "$23,450"
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8">
        <Link href="/business/quotations" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Quotations
        </Link>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                Proposal Details
              </h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/50">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {quote.status}
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Proposal ID: {quote.id} &bull; Generated on {quote.date}</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={handleEdit}
              className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm transition-colors flex items-center gap-2"
            >
              <Edit className="w-4 h-4" /> Edit
            </button>
            <button 
              onClick={handleDownloadPDF}
              className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> PDF
            </button>
            <button 
              onClick={handleResend}
              disabled={isResending}
              className="px-6 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isResending ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Send className="w-4 h-4" />
              )}
              {isResending ? "Sending..." : "Resend"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Customer Information */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Customer Profile</h3>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Name</p>
              <p className="text-slate-900 dark:text-white font-semibold">{quote.customerName}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Installation Address</p>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <p className="text-slate-900 dark:text-white font-medium">{quote.address}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* System Specifications */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] flex items-center justify-center">
              <Sun className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">System Specs</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">System Size</p>
              <p className="text-slate-900 dark:text-white font-semibold">{quote.systemSize}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Battery</p>
              <p className="text-slate-900 dark:text-white font-semibold">{quote.batteryAdded}</p>
            </div>
            <div className="col-span-2 mt-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Hardware</p>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 font-medium">
                  <Sun className="w-4 h-4 text-[#1C64F2]" /> {quote.panelType}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 font-medium">
                  <Zap className="w-4 h-4 text-[#1C64F2]" /> {quote.inverterType}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Financial Summary */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="md:col-span-2 bg-slate-900 dark:bg-[#0B1120] rounded-[32px] p-8 md:p-10 shadow-xl border border-slate-800">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 text-[#1C64F2] flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-white">Financial Breakdown</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-slate-300">
                <span className="font-medium">Gross Solar Cost</span>
                <span className="font-semibold">{quote.financials.grossCost}</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span className="font-medium">Battery Cost</span>
                <span className="font-semibold">{quote.financials.batteryCost}</span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-slate-800 text-slate-100">
                <span className="font-bold">Total Gross System Cost</span>
                <span className="font-bold">{quote.financials.totalGross}</span>
              </div>
              <div className="flex justify-between items-center text-emerald-400">
                <span className="font-medium flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Tax Credit (30%)</span>
                <span className="font-bold">{quote.financials.subsidy}</span>
              </div>
            </div>
            
            <div className="bg-slate-800/50 rounded-2xl p-6 flex flex-col justify-center border border-slate-700/50">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">Net System Cost</p>
              <p className="text-5xl font-extrabold text-white text-center tracking-tight">
                {quote.financials.netCost}
              </p>
              <button 
                onClick={handleDownloadPDF}
                className="mt-8 w-full py-4 rounded-xl bg-[#1C64F2] hover:bg-blue-600 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all"
              >
                Download Client Invoice
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}