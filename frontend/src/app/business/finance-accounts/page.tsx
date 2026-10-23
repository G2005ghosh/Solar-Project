"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  Search, Plus, Landmark, Receipt, CheckCircle, 
  FileText, CalendarX, Edit2, ChevronDown, Download, MoreHorizontal
} from "lucide-react";
import Link from "next/link";

interface InvoiceRecord {
  id: string;
  customer: string;
  amount: number;
  dueDate: string;
  status: string;
}

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState("invoice");

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTab = sessionStorage.getItem("apnasolar_finance_tab");
      if (savedTab) {
        queueMicrotask(() => {
          setActiveTab(savedTab);
        });
      }
    }
  }, []);

  const handleSelectTab = (tab: string) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("apnasolar_finance_tab", tab);
    }
  };
  const [activeFollowUp, setActiveFollowUp] = useState("all");
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = sessionStorage.getItem("apnasolar_invoices");
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return [];
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);

  const handleDownloadInvoice = (inv: InvoiceRecord) => {
    const content = `INVOICE\n\nID: ${inv.id}\nCustomer: ${inv.customer}\nAmount: ₹${inv.amount.toLocaleString('en-IN')}\nDue Date: ${inv.dueDate}\nStatus: ${inv.status}\n`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${inv.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteInvoice = (id: string) => {
    const updated = invoices.filter(inv => inv.id !== id);
    setInvoices(updated);
    sessionStorage.setItem("apnasolar_invoices", JSON.stringify(updated));
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDaysOverdue = (dueDateStr: string) => {
    if (!dueDateStr) return -1;
    const due = new Date(dueDateStr);
    const diffTime = today.getTime() - due.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  const followUpCounts = {
    all: invoices.length,
    not_due: 0,
    "1_30": 0,
    "31_60": 0,
    "61_plus": 0,
    no_date: 0
  };

  invoices.forEach(inv => {
    if (!inv.dueDate) {
      followUpCounts.no_date++;
      return;
    }
    const daysOverdue = getDaysOverdue(inv.dueDate);
    if (daysOverdue <= 0) {
      followUpCounts.not_due++;
    } else if (daysOverdue >= 1 && daysOverdue <= 30) {
      followUpCounts["1_30"]++;
    } else if (daysOverdue >= 31 && daysOverdue <= 60) {
      followUpCounts["31_60"]++;
    } else if (daysOverdue >= 61) {
      followUpCounts["61_plus"]++;
    }
  });

  const filteredInvoices = invoices.filter(inv => {
    let followUpMatch = true;
    if (activeFollowUp !== "all") {
      if (activeFollowUp === "no_date") {
        followUpMatch = !inv.dueDate;
      } else if (!inv.dueDate) {
        followUpMatch = false;
      } else {
        const daysOverdue = getDaysOverdue(inv.dueDate);
        if (activeFollowUp === "not_due") followUpMatch = daysOverdue <= 0;
        else if (activeFollowUp === "1_30") followUpMatch = (daysOverdue >= 1 && daysOverdue <= 30);
        else if (activeFollowUp === "31_60") followUpMatch = (daysOverdue >= 31 && daysOverdue <= 60);
        else if (activeFollowUp === "61_plus") followUpMatch = (daysOverdue >= 61);
      }
    }

    const searchMatch = inv.customer.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        inv.id.toLowerCase().includes(searchQuery.toLowerCase());
                        
    const statusMatch = statusFilter === "All statuses" || inv.status === statusFilter;

    return followUpMatch && searchMatch && statusMatch;
  });

  return (
    <div className="p-6 lg:p-8 font-sans max-w-[1400px] mx-auto space-y-6 min-h-screen">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-2">
        <div>
          <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-1">
            Finance Workspace
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Finance & accounts
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Your invoices, customer receipts and payment follow-ups in one ledger.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 flex items-center justify-center hover:bg-emerald-100 transition-colors">
            <CheckCircle className="w-5 h-5" />
          </button>
          
          <Link href="/business/finance-accounts/bank-and-cash">
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm transition-all border border-slate-200 dark:border-slate-700 shadow-sm">
              <Landmark className="w-4 h-4 text-slate-500" /> Bank & cash
            </button>
          </Link>
          
          <Link href="/business/finance-accounts/record-payment">
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm transition-all border border-slate-200 dark:border-slate-700 shadow-sm">
              <Receipt className="w-4 h-4 text-slate-500" /> Record payment
            </button>
          </Link>
          
          <Link href="/business/finance-accounts/invoices">
            <button className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all">
              <Plus className="w-4 h-4" /> Create invoice
            </button>
          </Link>
        </div>
      </div>

      {/* Secondary Finance Navigation Menu */}
      <div className="flex items-center gap-2 overflow-x-auto py-2 mb-6 border-b border-slate-200 dark:border-slate-800 scrollbar-hide">
        {[
          { name: "Dashboard", href: "/business/finance-accounts", active: true },
          { name: "Expenses", href: "/business/finance-accounts/expenses", active: false },
          { name: "Vendors & Purchases", href: "/business/finance-accounts/vendors-purchases", active: false },
          { name: "GST", href: "/business/finance-accounts/gst", active: false },
          { name: "Payments", href: "/business/finance-accounts/payments", active: false },
          { name: "Reports", href: "/business/finance-accounts/reports", active: false },
        ].map((item) => (
          <Link key={item.name} href={item.href}>
            <button className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-bold transition-all ${
              item.active 
                ? 'bg-[#1C64F2] text-white shadow-md shadow-blue-500/20' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
            }`}>
              {item.name}
            </button>
          </Link>
        ))}
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Issued tax invoices", value: "₹" + invoices.filter(i => i.status === "Sent").reduce((sum, i) => sum + i.amount, 0).toLocaleString('en-IN'), desc: "Excludes drafts, proformas and voids", icon: FileText },
          { title: "Received INR", value: "₹0", desc: "Customer money received in loaded records, excludes refunds", icon: CheckCircle },
          { title: "Overdue invoices", value: "₹0", desc: "0 issued invoices past due", icon: CalendarX },
          { title: "Draft invoices", value: invoices.filter(i => i.status === "Draft").length.toString(), desc: `${invoices.filter(i => i.status === "Draft").length} manual receipts to review`, icon: Edit2 },
        ].map((metric, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-700/50 flex flex-col justify-between h-full hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{metric.title}</span>
              <metric.icon className="w-4 h-4 text-slate-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{metric.value}</div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight max-w-[90%]">
                {metric.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row gap-4 pt-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Invoice number or customer" 
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium"
          />
        </div>
        <div className="relative">
          <button 
            onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
            className="flex items-center justify-between gap-4 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 min-w-[160px]"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400"/> {statusFilter}
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {isStatusDropdownOpen && (
            <div className="absolute right-0 mt-2 w-full min-w-[160px] bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg py-1 z-10">
              {["All statuses", "Draft", "Sent"].map((status) => (
                <button
                  key={status}
                  onClick={() => {
                    setStatusFilter(status);
                    setIsStatusDropdownOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700/50 ${
                    statusFilter === status ? 'text-[#1C64F2]' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 pt-4">
        
        {/* Left Column: Ledger */}
        <div className="lg:col-span-3">
          {/* Tabs */}
          <div className="flex items-center gap-6 mb-4">
            <button 
              onClick={() => handleSelectTab("invoice")}
              className={`flex items-center gap-2 pb-2 font-bold text-sm transition-all border-b-2 ${
                activeTab === "invoice" 
                  ? "border-[#1C64F2] text-[#1C64F2]" 
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400"
              }`}
            >
              <span className={`px-3 py-1 rounded-full text-xs ${activeTab === 'invoice' ? 'bg-[#1C64F2] text-white' : ''}`}>Invoice ledger</span>
              <span className="text-xs">{invoices.length}</span>
            </button>
            <button 
              onClick={() => handleSelectTab("payment")}
              className={`flex items-center gap-2 pb-2 font-bold text-sm transition-all border-b-2 ${
                activeTab === "payment" 
                  ? "border-[#1C64F2] text-[#1C64F2]" 
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400"
              }`}
            >
              Payment receipts
              <span className="text-xs">0</span>
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[400px]">
            {/* Table Header */}
            <div className="grid grid-cols-5 gap-4 px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              <div className="col-span-1">INVOICE / CUSTOMER</div>
              <div className="col-span-1">AMOUNT</div>
              <div className="col-span-1">DUE DATE</div>
              <div className="col-span-1">STATUS</div>
              <div className="col-span-1 text-right">ACTION</div>
            </div>

            {filteredInvoices.length > 0 ? (
              <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
                {filteredInvoices.map((inv, idx) => (
                  <div key={idx} className="grid grid-cols-5 gap-4 px-6 py-4 items-center hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                    <div className="col-span-1">
                      <div className="font-bold text-slate-900 dark:text-white">{inv.id}</div>
                      <div className="text-xs text-slate-500">{inv.customer}</div>
                    </div>
                    <div className="col-span-1 font-semibold text-slate-700 dark:text-slate-300">
                      ₹{inv.amount.toLocaleString('en-IN')}
                    </div>
                    <div className="col-span-1 text-sm text-slate-500">
                      {inv.dueDate}
                    </div>
                    <div className="col-span-1">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        inv.status === 'Draft' 
                          ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          : 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}>
                        {inv.status}
                      </span>
                    </div>
                    <div className="col-span-1 flex justify-end gap-2">
                      <button 
                        onClick={() => handleDownloadInvoice(inv)}
                        title="Download Invoice"
                        className="p-2 text-[#1C64F2] hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      >
                        <Download className="w-[18px] h-[18px]" strokeWidth={2.5} />
                      </button>
                      <button 
                        onClick={() => handleDeleteInvoice(inv.id)}
                        title="More Options / Delete"
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors"
                      >
                        <MoreHorizontal className="w-[18px] h-[18px]" strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-16 h-full mt-10">
                <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                  <FileText className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                  Your invoice ledger starts here
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm">
                  Create a standalone invoice or link it to a project.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Collection Follow-up Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 p-6 shadow-sm sticky top-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Collection follow-up</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Follow up issued invoices by their due date.
            </p>

            <div className="space-y-2">
              {[
                { id: "all", label: "All invoices", count: followUpCounts.all },
                { id: "not_due", label: "Not yet due", count: followUpCounts.not_due },
                { id: "1_30", label: "1-30 days overdue", count: followUpCounts["1_30"] },
                { id: "31_60", label: "31-60 days overdue", count: followUpCounts["31_60"] },
                { id: "61_plus", label: "61+ days overdue", count: followUpCounts["61_plus"] },
                { id: "no_date", label: "No due date", count: followUpCounts.no_date },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveFollowUp(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    activeFollowUp === item.id
                      ? "bg-[#1C64F2] text-white shadow-md shadow-blue-500/20"
                      : "bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  {item.label}
                  <span className={`${activeFollowUp === item.id ? "text-blue-100" : "text-slate-400"}`}>
                    {item.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}