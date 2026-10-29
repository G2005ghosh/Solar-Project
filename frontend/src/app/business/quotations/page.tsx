"use client";

import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, Plus, Search, Download, Send, 
  MoreHorizontal, ArrowUpRight, DollarSign, 
  CheckCircle2, Clock, FileEdit, Trash2, X, ChevronDown, Check, Eye
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// Types
type QuoteStatus = "Draft" | "Sent" | "Accepted" | "Expired" | "Rejected";

interface Quote {
  id: string;
  customer: string;
  project: string;
  amount: number;
  status: QuoteStatus;
  date: string;
  expiry: string;
  systemSize: string;
}

interface QuoteApiRecord {
  id?: string;
  customer_name?: string;
  title?: string;
  gross_price?: string | number;
  total_amount?: string | number;
  status?: string;
  created_at?: string;
  system_size?: string;
  panel_count?: number;
}

// Dynamic metrics calculation helper
function getMetrics(quotes: Quote[]) {
  const total = quotes.length;
  const totalValue = quotes.reduce((acc, q) => acc + q.amount, 0);
  const accepted = quotes.filter(q => q.status === 'Accepted').length;
  const pending = quotes.filter(q => q.status === 'Sent' || q.status === 'Draft').length;

  const formattedVal = totalValue >= 10000000 
    ? `₹${(totalValue / 10000000).toFixed(1)} Cr`
    : totalValue >= 100000 
    ? `₹${(totalValue / 100000).toFixed(1)}L` 
    : `₹${totalValue.toLocaleString('en-IN')}`;

  return [
    { title: "Total Quotes Generated", value: total.toString(), trend: total > 0 ? "+12% this month" : "No quotes yet", icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Value Proposed", value: total > 0 ? formattedVal : "₹0", trend: total > 0 ? "+₹2.5L this month" : "₹0 pipeline", icon: DollarSign, color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { title: "Accepted Quotes", value: accepted.toString(), trend: total > 0 ? `${((accepted/total)*100).toFixed(0)}% conversion` : "0% conversion", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "Pending Responses", value: pending.toString(), trend: pending > 0 ? "Needs follow-up" : "0 pending", icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];
}

export default function QuotationsPage() {
  const [quotesList, setQuotesList] = useState<Quote[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [activeModalView, setActiveModalView] = useState<"list" | "create">("list");

  useEffect(() => {
    let isMounted = true;
    async function fetchBusinessQuotes() {
      try {
        const dbQuotes = await api.get<QuoteApiRecord[]>('/business/quotations');
        if (isMounted && Array.isArray(dbQuotes) && dbQuotes.length > 0) {
          const mapped: Quote[] = dbQuotes.map((q: QuoteApiRecord) => ({
            id: q.id || `QTN-${Math.floor(100 + Math.random() * 900)}`,
            customer: q.customer_name || q.title || "Solar Prospect",
            project: q.title || "Turnkey Rooftop Solar",
            amount: parseFloat(String(q.gross_price || q.total_amount || 345000)),
            status: (q.status === 'SENT' ? 'Sent' : q.status === 'ACCEPTED' ? 'Accepted' : q.status || 'Sent') as QuoteStatus,
            date: q.created_at ? new Date(q.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Recent',
            expiry: '30 Days',
            systemSize: q.system_size || `${q.panel_count ? (q.panel_count * 0.54).toFixed(1) : 6.5} kW`
          }));
          setQuotesList(mapped);
          return;
        }
      } catch (err) {
        console.warn('Backend business quotations fetch failed, checking cache:', err);
      }

      // If no quotes exist, remain empty for fresh user experience
      if (isMounted) {
        setQuotesList([]);
      }
    }

    fetchBusinessQuotes();
    return () => { isMounted = false; };
  }, []);
  
  // Template Creation States
  // Template Creation States
  const [scalingRules, setScalingRules] = useState([{ id: 1, scaleBy: "Per panel" }]);
  const [terms, setTerms] = useState([{ id: 1, text: "" }]);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [editingTemplateId, setEditingTemplateId] = useState<number | null>(null);

  // Custom Dropdown States
  const [isProgramDropdownOpen, setIsProgramDropdownOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState("All programs");
  const [programSearchTerm, setProgramSearchTerm] = useState("");
  const availablePrograms = ["All programs", "Standard EPC", "PM Surya Ghar", "Commercial CAPEX", "Industrial OPEX"];

  // New Dropdown States for all Template Configuration fields
  const [selectedTemplateName, setSelectedTemplateName] = useState("Complete Solar Package • 540-550W - organization variant");
  const [isTemplateNameDropdownOpen, setIsTemplateNameDropdownOpen] = useState(false);
  const [templateNameSearchTerm, setTemplateNameSearchTerm] = useState("");
  const availableTemplateNames = [
    "Complete Solar Package • 540-550W - organization variant",
    "Complete Solar Package • Emmvee 580W - organization variant",
    "ApnaSolar reviewed 3 kW rooftop baseline",
    "Commercial 50 kW High-Efficiency Package",
    "Residential 5 kW Hybrid Inverter Setup"
  ];

  const [selectedRefCapacity, setSelectedRefCapacity] = useState("");
  const [isRefCapacityDropdownOpen, setIsRefCapacityDropdownOpen] = useState(false);
  const [refCapacitySearchTerm, setRefCapacitySearchTerm] = useState("");
  const availableRefCapacities = ["3", "5", "8", "10", "15", "25", "50", "100"];

  const [selectedProposalOption, setSelectedProposalOption] = useState("standard");
  const [isProposalOptionDropdownOpen, setIsProposalOptionDropdownOpen] = useState(false);
  const [proposalOptionSearchTerm, setProposalOptionSearchTerm] = useState("");
  const availableProposalOptions = ["standard", "turnkey", "DCR compliant", "reviewed platform baseline", "custom EPC"];

  const [selectedProposalTitle, setSelectedProposalTitle] = useState("Solar proposal");
  const [isProposalTitleDropdownOpen, setIsProposalTitleDropdownOpen] = useState(false);
  const [proposalTitleSearchTerm, setProposalTitleSearchTerm] = useState("");
  const availableProposalTitles = [
    "Solar proposal",
    "Turnkey EPC Rooftop Proposal",
    "Commercial Solar System Proposal",
    "PM Surya Ghar Subsidy Proposal"
  ];

  const [selectedValidity, setSelectedValidity] = useState("15");
  const [isValidityDropdownOpen, setIsValidityDropdownOpen] = useState(false);
  const [validitySearchTerm, setValiditySearchTerm] = useState("");
  const availableValidities = ["7", "15", "30", "45", "60", "90"];

  const [openScaleByDropdown, setOpenScaleByDropdown] = useState<number | null>(null);
  const [scaleBySearchTerm, setScaleBySearchTerm] = useState("");
  const scaleByOptions = ["Fixed", "Per kW", "Per panel"];

  interface TemplateItem {
    id: number;
    name: string;
    version: string;
    program: string;
    rules: number;
    proposalOption: string;
    status: string;
  }

  const [templatesList, setTemplatesList] = useState<TemplateItem[]>([
    { id: 1, name: "Complete Solar Package • 540-550W", version: "ApnaSolar baseline • v1 • frozen when used", program: "All programs", rules: 1, proposalOption: "turnkey", status: "Active" },
    { id: 2, name: "Complete Solar Package • Emmvee 580W", version: "ApnaSolar baseline • v1 • frozen when used", program: "All programs", rules: 1, proposalOption: "DCR", status: "Active" },
    { id: 3, name: "ApnaSolar reviewed 3 kW rooftop baseline", version: "ApnaSolar baseline • v1 • frozen when used", program: "All programs", rules: 9, proposalOption: "reviewed platform baseline", status: "Active" }
  ]);

  const templateCounterRef = React.useRef(100);

  const handleUseTemplate = (tpl: TemplateItem) => {
    // 1. Check if an organization variant / draft already exists for this template
    const existingDraft = templatesList.find(t => 
      t.id === tpl.id || 
      t.name === `${tpl.name} - organization variant` ||
      (tpl.name.includes("- organization variant") && t.name === tpl.name)
    );

    if (existingDraft && existingDraft.status === "Draft") {
      // Edit the existing draft without creating a duplicate
      handleEditDraft(existingDraft);
      return;
    }

    // 2. Otherwise create a single organization variant draft
    const clonedName = tpl.name.includes("- organization variant") 
      ? tpl.name 
      : `${tpl.name} - organization variant`;
    setNewTemplateName(clonedName);
    setSelectedProgram(tpl.program);
    setSelectedProposalOption(tpl.proposalOption || "standard");
    
    const generatedRules = Array.from({ length: tpl.rules || 1 }).map((_, i) => ({
      id: templateCounterRef.current + i + 1,
      scaleBy: "Per panel"
    }));
    setScalingRules(generatedRules);
    
    const newDraftId = ++templateCounterRef.current;
    setEditingTemplateId(newDraftId);
    
    const instantDraft: TemplateItem = {
      id: newDraftId,
      name: clonedName,
      version: "Organization • v1 • frozen when used",
      program: tpl.program,
      rules: generatedRules.length,
      proposalOption: tpl.proposalOption || "standard",
      status: "Draft"
    };
    
    // Replace the base template or prepend the single draft, ensuring no duplicates
    setTemplatesList(prev => [instantDraft, ...prev.filter(t => t.name !== clonedName)]);
    setActiveModalView("create");
  };

  const handleEditDraft = (tpl: TemplateItem) => {
    setEditingTemplateId(tpl.id);
    setNewTemplateName(tpl.name);
    setSelectedProgram(tpl.program);
    setSelectedProposalOption(tpl.proposalOption || "standard");
    const generatedRules = Array.from({ length: tpl.rules || 1 }).map((_, i) => ({
      id: templateCounterRef.current + i + 1,
      scaleBy: "Per panel"
    }));
    setScalingRules(generatedRules);
    setActiveModalView("create");
  };

  const handlePublishTemplate = (tplId: number) => {
    setTemplatesList(prev => {
      const target = prev.find(t => t.id === tplId);
      if (!target) return prev;
      
      const published = {
        ...target,
        status: "Active",
        version: target.version.replace("Draft", "ApnaSolar baseline").replace("Organization", "ApnaSolar baseline")
      };

      // Keep only one copy of this template
      const baseName = target.name.replace(" - organization variant", "");
      return prev
        .filter(t => t.id !== tplId && t.name !== baseName)
        .concat([published]);
    });
  };

  const handleSaveTemplate = () => {
    setIsSavingTemplate(true);
    setTimeout(() => {
      if (editingTemplateId) {
        // Update existing draft with any new changes typed in the form
        setTemplatesList(prev => prev.map(t => 
          t.id === editingTemplateId 
            ? { ...t, name: newTemplateName.trim() || "Untitled Template", program: selectedProgram, rules: scalingRules.length } 
            : t
        ));
      } else {
        // Fallback for creating a totally new template from scratch
        const newTemplate = {
          id: Date.now(),
          name: newTemplateName.trim() || "Untitled Template",
          version: "Organization • v1 • frozen when used",
          program: selectedProgram,
          rules: scalingRules.length,
          proposalOption: "standard",
          status: "Draft"
        };
        setTemplatesList([newTemplate, ...templatesList]);
      }
      
      setIsSavingTemplate(false);
      setActiveModalView("list");
      setNewTemplateName("");
      setEditingTemplateId(null);
      setScalingRules([{ id: 1, scaleBy: "systemSize" }]);
      setTerms([{ id: 1, text: "" }]);
    }, 1200);
  };

  const handleSendQuote = (id: string) => {
    setQuotesList(prev => prev.map(q => q.id === id ? { ...q, status: "Sent" } : q));
  };

  const handleDeleteQuote = (id: string) => {
    setQuotesList(prev => prev.filter(q => q.id !== id));
  };

  const handleDuplicateQuote = (quote: Quote) => {
    const newQuote = { ...quote, id: `QT-2026-00${quotesList.length + 1}`, status: "Draft" as QuoteStatus, date: "Today" };
    setQuotesList(prev => [newQuote, ...prev]);
  };

  const filteredQuotes = quotesList.filter(quote => 
    (filterStatus === "All" || quote.status === filterStatus) &&
    (quote.customer.toLowerCase().includes(searchQuery.toLowerCase()) || quote.id.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleExportQuotes = () => {
    const headers = ["Quote ID", "Customer", "Project", "Amount", "System Size", "Status", "Date", "Expiry"];
    const csvData = filteredQuotes.map(q => [
      q.id,
      q.customer,
      q.project,
      q.amount.toString(),
      q.systemSize,
      q.status,
      q.date,
      q.expiry
    ]);
    
    const csvContent = [
      headers.join(","),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `quotations_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusStyle = (status: QuoteStatus) => {
    switch (status) {
      case "Accepted": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "Sent": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "Draft": return "bg-slate-500/10 text-slate-500 border-slate-500/20 dark:text-slate-400";
      case "Expired": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "Rejected": return "bg-red-500/10 text-red-500 border-red-500/20";
      default: return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8"
      >
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
            Quotations
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm md:text-base">
            Create, manage, and track customer proposals and quotes.
          </p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button 
            onClick={handleExportQuotes}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[#1e3a8a] dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all shadow-sm"
          >
            <Download className="w-[18px] h-[18px]" />
            <span className="text-[15px] font-medium">Export</span>
          </button>
          
          <Link href="/business/quotations/price-list">
            <button className="flex-1 md:flex-none flex items-center justify-center px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-blue-700 dark:text-blue-400 transition-colors shadow-sm">
              <span className="text-sm font-semibold">Price List</span>
            </button>
          </Link>

          <button 
            onClick={() => setIsTemplateModalOpen(true)}
            className="flex-1 md:flex-none flex items-center justify-center px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-blue-700 dark:text-blue-400 transition-colors shadow-sm"
          >
            <span className="text-sm font-semibold">Manage templates</span>
          </button>

          <Link href="/business/quotations/new">
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all">
              <Plus className="w-5 h-5" />
              <span className="font-semibold">New Quote</span>
            </button>
          </Link>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {getMetrics(quotesList).map((metric, i) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${metric.bg} ${metric.color}`}>
                <metric.icon className="w-6 h-6" />
              </div>
              <span className="flex items-center text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                <ArrowUpRight className="w-3 h-3 mr-1" />
                {metric.trend.split(' ')[0]}
              </span>
            </div>
            <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{metric.title}</h3>
            <p className="text-2xl font-bold text-slate-800 dark:text-white">{metric.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Content Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        {/* Toolbar */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by quote ID or customer..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:text-white"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
            {["All", "Draft", "Sent", "Accepted", "Expired", "Rejected"].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                  filterStatus === status 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20" 
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                <th className="p-5">Quote ID / Date</th>
                <th className="p-5">Customer & Project</th>
                <th className="p-5">Amount & Size</th>
                <th className="p-5">Status</th>
                <th className="p-5">Valid Until</th>
                <th className="p-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredQuotes.length > 0 ? (
                filteredQuotes.map((quote) => (
                  <tr key={quote.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors group">
                    <td className="p-5">
                      <div className="font-medium text-slate-900 dark:text-white">{quote.id}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{quote.date}</div>
                    </td>
                    <td className="p-5">
                      <div className="font-medium text-slate-900 dark:text-white">{quote.customer}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{quote.project}</div>
                    </td>
                    <td className="p-5">
                      <div className="font-medium text-slate-900 dark:text-white">{formatCurrency(quote.amount)}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{quote.systemSize}</div>
                    </td>
                    <td className="p-5">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusStyle(quote.status)}`}>
                        {quote.status}
                      </span>
                    </td>
                    <td className="p-5 text-sm text-slate-600 dark:text-slate-400">
                      {quote.expiry}
                    </td>
                    <td className="p-5">
                      <div className="flex items-center justify-end gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/business/quotations/${quote.id}`}>
                          <button 
                            title="View Details" 
                            className="p-2 text-slate-400 hover:text-[#1C64F2] transition-colors"
                          >
                            <Eye className="w-[18px] h-[18px]" />
                          </button>
                        </Link>
                        <button 
                          onClick={() => handleSendQuote(quote.id)}
                          title="Send Quote" 
                          className="p-2 text-slate-400 hover:text-[#1C64F2] transition-colors"
                        >
                          <Send className="w-[18px] h-[18px]" />
                        </button>
                        <button 
                          title="Download PDF" 
                          className="p-2 text-slate-400 hover:text-[#1C64F2] transition-colors"
                        >
                          <Download className="w-[18px] h-[18px]" />
                        </button>
                        <button 
                          onClick={() => handleDuplicateQuote(quote)}
                          title="Duplicate Quote" 
                          className="p-2 text-slate-400 hover:text-[#1C64F2] transition-colors"
                        >
                          <FileEdit className="w-[18px] h-[18px]" />
                        </button>
                        <button 
                          onClick={() => handleDeleteQuote(quote.id)}
                          title="Delete Quote"
                          className="ml-1 px-3 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-400 hover:text-rose-500 rounded-xl transition-colors"
                        >
                          <MoreHorizontal className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-500 dark:text-slate-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-20 text-blue-500" />
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">No customer quotations yet</p>
                    <p className="text-sm text-slate-500 mb-4">Generate your first solar EPC quotation or proposal to share with prospects.</p>
                    <Link href="/business/quotations/new">
                      <Button className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-xl gap-2 font-semibold text-xs shadow-md shadow-blue-500/20 px-4 py-2">
                        <Plus className="w-4 h-4" /> Create First Quotation
                      </Button>
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Template Modal Overlay */}
      <AnimatePresence>
        {isTemplateModalOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40"
              onClick={() => setIsTemplateModalOpen(false)}
            />
            
            {/* Modal Container */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
              <motion.div 
                initial={{ opacity: 0, scale: 0.98, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 15 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="w-full max-w-[1200px] bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col h-[85vh] pointer-events-auto"
              >
                
                {activeModalView === "list" ? (
                  <>
                    {/* Header Section */}
                    <div className="p-6 md:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-start justify-between gap-6 shrink-0 bg-white dark:bg-slate-900 z-10 relative">
                      <div>
                        <div className="text-[11px] font-extrabold tracking-widest text-[#1C64F2] uppercase mb-2">
                          REUSABLE COMMERCIAL SOURCE
                        </div>
                        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">
                          Commercial templates
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-2xl leading-relaxed font-medium">
                          Copy or create → edit details → save draft → publish for quotations. Published copies stay unchanged; New revision lets you update them safely.
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-3 shrink-0 mt-2 md:mt-0">
                        <button 
                          onClick={() => setActiveModalView("create")}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm transition-colors"
                        >
                          <Plus className="w-4 h-4" /> New template
                        </button>
                    <button 
                      onClick={() => setIsTemplateModalOpen(false)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-full hover:bg-rose-50 dark:hover:bg-rose-900/20 text-slate-500 hover:text-rose-600 font-bold text-sm transition-colors"
                    >
                      Close <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Scrollable Table Area */}
                <div className="flex-1 overflow-auto p-6 md:p-10 bg-slate-50/80 dark:bg-[#0B1120]">
                  <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 shadow-sm">
                    <div className="overflow-hidden rounded-[32px]">
                      <table className="w-full text-left border-collapse min-w-[900px]">
                        <thead className="bg-white dark:bg-slate-900 sticky top-0 z-10">
                          <tr className="text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-extrabold border-b border-slate-100 dark:border-slate-800">
                            <th className="px-8 py-6">TEMPLATE / VERSION</th>
                            <th className="px-6 py-6">PROGRAM</th>
                            <th className="px-6 py-6">RULES</th>
                            <th className="px-6 py-6">PROPOSAL OPTION</th>
                            <th className="px-6 py-6">STATUS</th>
                            <th className="px-8 py-6 text-right">ACTION</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100/80 dark:divide-slate-800/50">
                          {templatesList.map((tpl) => (
                            <tr key={tpl.id} className="hover:bg-blue-50/30 dark:hover:bg-slate-800/30 transition-colors group">
                              <td className="px-8 py-6">
                                <div className="flex items-start gap-4">
                                  <div className="w-12 h-12 shrink-0 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105">
                                    <FileText className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <div className="font-extrabold text-slate-900 dark:text-white text-base mb-1">{tpl.name}</div>
                                    <div className="text-xs font-semibold text-slate-400 dark:text-slate-500">{tpl.version}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-6 text-sm font-bold text-slate-700 dark:text-slate-300">{tpl.program}</td>
                              <td className="px-6 py-6 text-sm font-bold text-slate-700 dark:text-slate-300">{tpl.rules}</td>
                              <td className="px-6 py-6 text-sm font-bold text-slate-700 dark:text-slate-300">{tpl.proposalOption}</td>
                              <td className="px-6 py-6">
                                <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-blue-50 dark:bg-blue-900/30 text-[#1C64F2] dark:text-blue-400 shadow-sm border border-blue-100/50 dark:border-blue-800/50">
                                  {tpl.status}
                                </span>
                              </td>
                              <td className="px-8 py-6">
                                {tpl.status === "Draft" ? (
                                  <div className="flex flex-row items-center justify-end gap-3">
                                    <button 
                                      onClick={() => handleEditDraft(tpl)}
                                      className="px-5 py-2.5 rounded-full bg-slate-100/80 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#1C64F2] dark:text-blue-400 font-bold text-xs transition-colors whitespace-nowrap"
                                    >
                                      Edit draft
                                    </button>
                                    <button 
                                      onClick={() => handlePublishTemplate(tpl.id)}
                                      className="px-5 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all transform hover:scale-105 active:scale-95 whitespace-nowrap"
                                    >
                                      Publish
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-end gap-2">
                                    <button className="text-[11px] font-extrabold tracking-wide text-slate-400 hover:text-slate-900 dark:text-slate-500 dark:hover:text-white transition-colors">
                                      Set as default
                                    </button>
                                    <button 
                                      onClick={() => handleUseTemplate(tpl)}
                                      className="px-5 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all transform hover:scale-105 active:scale-95 whitespace-nowrap"
                                    >
                                      Use as organization template
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                </>
                ) : (
                  <>
                    {/* Create View Header */}
                    <div className="p-6 md:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-start justify-between gap-6 shrink-0 bg-white dark:bg-slate-900 z-10 relative">
                      <div>
                        <div className="text-[11px] font-extrabold tracking-widest text-[#1C64F2] uppercase mb-2">
                          REUSABLE COMMERCIAL SOURCE
                        </div>
                        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">
                          Edit organization template
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-2xl leading-relaxed font-medium">
                          Copy or create → edit details → save draft → publish for quotations. Published copies stay unchanged; New revision lets you update them safely.
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 mt-2 md:mt-0">
                        <button 
                          onClick={() => setActiveModalView("list")} 
                          className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-colors"
                        >
                          Back to library
                        </button>
                        <button 
                          onClick={() => setIsTemplateModalOpen(false)} 
                          className="flex items-center gap-2 px-5 py-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-sm transition-colors"
                        >
                          Close
                        </button>
                      </div>
                    </div>

                    {/* Create View Form Area */}
                    <div className="flex-1 overflow-auto p-6 md:p-8 bg-slate-50/80 dark:bg-[#0B1120] space-y-8">
                      
                      {/* Configuration Card */}
                      <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-6 md:p-10 shadow-sm">
                        <div className="flex items-center gap-4 mb-8">
                          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] flex items-center justify-center">
                            <FileText className="w-6 h-6" />
                          </div>
                          <div>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Template Configuration</h2>
                            <p className="text-sm text-slate-500 font-medium">Define the core parameters for this commercial template.</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                          <div className="space-y-6">
                            
                            {/* Template name Dropdown */}
                            <div className="flex flex-col gap-2 relative">
                              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase">Template name</label>
                              <div className="relative">
                                <div 
                                  onClick={() => setIsTemplateNameDropdownOpen(!isTemplateNameDropdownOpen)}
                                  className={`w-full px-5 py-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                                    isTemplateNameDropdownOpen 
                                      ? "bg-white dark:bg-slate-900 border-[#1C64F2] ring-2 ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                                      : "bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                  }`}
                                >
                                  {isTemplateNameDropdownOpen ? (
                                    <div className="flex items-center gap-2 w-full">
                                      <Search className="w-4 h-4 text-[#1C64F2]" />
                                      <input 
                                        type="text" 
                                        autoFocus
                                        placeholder="Type or select..." 
                                        value={templateNameSearchTerm}
                                        onChange={(e) => {
                                          setTemplateNameSearchTerm(e.target.value);
                                          setSelectedTemplateName(e.target.value);
                                          setNewTemplateName(e.target.value);
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        className="bg-transparent border-none focus:outline-none text-sm font-semibold w-full placeholder:text-slate-400 dark:text-white"
                                      />
                                    </div>
                                  ) : (
                                    <span className="font-semibold text-sm truncate pr-2">{newTemplateName || selectedTemplateName}</span>
                                  )}
                                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isTemplateNameDropdownOpen ? 'rotate-180' : ''}`} />
                                </div>

                                <AnimatePresence>
                                  {isTemplateNameDropdownOpen && (
                                    <motion.div 
                                      initial={{ opacity: 0, y: -5 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -5 }}
                                      className="absolute z-50 top-[calc(100%+8px)] left-0 w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden"
                                    >
                                      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Choose a template variant</span>
                                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                          {availableTemplateNames.length}
                                        </span>
                                      </div>
                                      <div className="p-2 flex flex-col gap-1 max-h-60 overflow-y-auto">
                                        {availableTemplateNames
                                          .filter(t => t.toLowerCase().includes(templateNameSearchTerm.toLowerCase()))
                                          .map((name) => (
                                          <div 
                                            key={name}
                                            onClick={() => {
                                              setSelectedTemplateName(name);
                                              setNewTemplateName(name);
                                              setIsTemplateNameDropdownOpen(false);
                                              setTemplateNameSearchTerm("");
                                            }}
                                            className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer text-sm font-bold transition-all ${
                                              (newTemplateName || selectedTemplateName) === name 
                                                ? "bg-[#1C64F2] text-white shadow-md shadow-blue-500/20" 
                                                : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                                            }`}
                                          >
                                            <span className="truncate pr-2">{name}</span>
                                            {(newTemplateName || selectedTemplateName) === name && <Check className="w-4 h-4 text-white shrink-0" />}
                                          </div>
                                        ))}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>

                            {/* Reference capacity Dropdown */}
                            <div className="flex flex-col gap-2 relative">
                              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase">Reference capacity (kW)</label>
                              <div className="relative">
                                <div 
                                  onClick={() => setIsRefCapacityDropdownOpen(!isRefCapacityDropdownOpen)}
                                  className={`w-full px-5 py-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                                    isRefCapacityDropdownOpen 
                                      ? "bg-white dark:bg-slate-900 border-[#1C64F2] ring-2 ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                                      : "bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                  }`}
                                >
                                  {isRefCapacityDropdownOpen ? (
                                    <div className="flex items-center gap-2 w-full">
                                      <Search className="w-4 h-4 text-[#1C64F2]" />
                                      <input 
                                        type="text" 
                                        autoFocus
                                        placeholder="Type or select capacity..." 
                                        value={refCapacitySearchTerm}
                                        onChange={(e) => {
                                          setRefCapacitySearchTerm(e.target.value);
                                          setSelectedRefCapacity(e.target.value);
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        className="bg-transparent border-none focus:outline-none text-sm font-semibold w-full placeholder:text-slate-400 dark:text-white"
                                      />
                                    </div>
                                  ) : (
                                    <span className="font-semibold text-sm">{selectedRefCapacity ? `${selectedRefCapacity} kW` : "Enter capacity"}</span>
                                  )}
                                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isRefCapacityDropdownOpen ? 'rotate-180' : ''}`} />
                                </div>

                                <AnimatePresence>
                                  {isRefCapacityDropdownOpen && (
                                    <motion.div 
                                      initial={{ opacity: 0, y: -5 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -5 }}
                                      className="absolute z-50 top-[calc(100%+8px)] left-0 w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden"
                                    >
                                      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Select standard capacity</span>
                                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                          {availableRefCapacities.length}
                                        </span>
                                      </div>
                                      <div className="p-2 flex flex-col gap-1 max-h-60 overflow-y-auto">
                                        {availableRefCapacities
                                          .filter(c => c.toLowerCase().includes(refCapacitySearchTerm.toLowerCase()))
                                          .map((cap) => (
                                          <div 
                                            key={cap}
                                            onClick={() => {
                                              setSelectedRefCapacity(cap);
                                              setIsRefCapacityDropdownOpen(false);
                                              setRefCapacitySearchTerm("");
                                            }}
                                            className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer text-sm font-bold transition-all ${
                                              selectedRefCapacity === cap 
                                                ? "bg-[#1C64F2] text-white shadow-md shadow-blue-500/20" 
                                                : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                                            }`}
                                          >
                                            <span>{cap} kW System</span>
                                            {selectedRefCapacity === cap && <Check className="w-4 h-4 text-white" />}
                                          </div>
                                        ))}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>

                            {/* Proposal title Dropdown */}
                            <div className="flex flex-col gap-2 relative">
                              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase">Proposal title</label>
                              <div className="relative">
                                <div 
                                  onClick={() => setIsProposalTitleDropdownOpen(!isProposalTitleDropdownOpen)}
                                  className={`w-full px-5 py-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                                    isProposalTitleDropdownOpen 
                                      ? "bg-white dark:bg-slate-900 border-[#1C64F2] ring-2 ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                                      : "bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                  }`}
                                >
                                  {isProposalTitleDropdownOpen ? (
                                    <div className="flex items-center gap-2 w-full">
                                      <Search className="w-4 h-4 text-[#1C64F2]" />
                                      <input 
                                        type="text" 
                                        autoFocus
                                        placeholder="Type or select title..." 
                                        value={proposalTitleSearchTerm}
                                        onChange={(e) => {
                                          setProposalTitleSearchTerm(e.target.value);
                                          setSelectedProposalTitle(e.target.value);
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        className="bg-transparent border-none focus:outline-none text-sm font-semibold w-full placeholder:text-slate-400 dark:text-white"
                                      />
                                    </div>
                                  ) : (
                                    <span className="font-semibold text-sm">{selectedProposalTitle}</span>
                                  )}
                                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isProposalTitleDropdownOpen ? 'rotate-180' : ''}`} />
                                </div>

                                <AnimatePresence>
                                  {isProposalTitleDropdownOpen && (
                                    <motion.div 
                                      initial={{ opacity: 0, y: -5 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -5 }}
                                      className="absolute z-50 top-[calc(100%+8px)] left-0 w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden"
                                    >
                                      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Choose proposal title template</span>
                                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                          {availableProposalTitles.length}
                                        </span>
                                      </div>
                                      <div className="p-2 flex flex-col gap-1 max-h-60 overflow-y-auto">
                                        {availableProposalTitles
                                          .filter(t => t.toLowerCase().includes(proposalTitleSearchTerm.toLowerCase()))
                                          .map((title) => (
                                          <div 
                                            key={title}
                                            onClick={() => {
                                              setSelectedProposalTitle(title);
                                              setIsProposalTitleDropdownOpen(false);
                                              setProposalTitleSearchTerm("");
                                            }}
                                            className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer text-sm font-bold transition-all ${
                                              selectedProposalTitle === title 
                                                ? "bg-[#1C64F2] text-white shadow-md shadow-blue-500/20" 
                                                : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                                            }`}
                                          >
                                            <span>{title}</span>
                                            {selectedProposalTitle === title && <Check className="w-4 h-4 text-white" />}
                                          </div>
                                        ))}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase">Price tax basis</label>
                              <select className="w-full px-5 py-3.5 rounded-2xl bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-semibold transition-all cursor-pointer">
                                <option>Use item tax settings</option>
                                <option>Exclusive of GST (18%)</option>
                                <option>Inclusive of all taxes</option>
                              </select>
                            </div>
                          </div>

                          <div className="space-y-6">
                            
                            {/* Program Dropdown */}
                            <div className="flex flex-col gap-2 relative">
                              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase">Program</label>
                              
                              <div className="relative">
                                <div 
                                  onClick={() => setIsProgramDropdownOpen(!isProgramDropdownOpen)}
                                  className={`w-full px-5 py-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                                    isProgramDropdownOpen 
                                      ? "bg-white dark:bg-slate-900 border-[#1C64F2] ring-2 ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                                      : "bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                  }`}
                                >
                                  {isProgramDropdownOpen ? (
                                    <div className="flex items-center gap-2 w-full">
                                      <Search className="w-4 h-4 text-[#1C64F2]" />
                                      <input 
                                        type="text" 
                                        autoFocus
                                        placeholder="Type to search..." 
                                        value={programSearchTerm}
                                        onChange={(e) => setProgramSearchTerm(e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                        className="bg-transparent border-none focus:outline-none text-sm font-semibold w-full placeholder:text-slate-400 dark:text-white"
                                      />
                                    </div>
                                  ) : (
                                    <span className="font-semibold text-sm">{selectedProgram}</span>
                                  )}
                                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isProgramDropdownOpen ? 'rotate-180' : ''}`} />
                                </div>

                                <AnimatePresence>
                                  {isProgramDropdownOpen && (
                                    <motion.div 
                                      initial={{ opacity: 0, y: -5 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -5 }}
                                      className="absolute z-50 top-[calc(100%+8px)] left-0 w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden"
                                    >
                                      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Choose an option</span>
                                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                          {availablePrograms.length}
                                        </span>
                                      </div>
                                      <div className="p-2 flex flex-col gap-1 max-h-60 overflow-y-auto">
                                        {availablePrograms
                                          .filter(p => p.toLowerCase().includes(programSearchTerm.toLowerCase()))
                                          .map((prog) => (
                                          <div 
                                            key={prog}
                                            onClick={() => {
                                              setSelectedProgram(prog);
                                              setIsProgramDropdownOpen(false);
                                              setProgramSearchTerm("");
                                            }}
                                            className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer text-sm font-bold transition-all ${
                                              selectedProgram === prog 
                                                ? "bg-[#1C64F2] text-white shadow-md shadow-blue-500/20" 
                                                : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                                            }`}
                                          >
                                            {prog}
                                            {selectedProgram === prog && <Check className="w-4 h-4 text-white" />}
                                          </div>
                                        ))}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>

                            {/* Proposal option Dropdown */}
                            <div className="flex flex-col gap-2 relative">
                              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase">Proposal option</label>
                              <div className="relative">
                                <div 
                                  onClick={() => setIsProposalOptionDropdownOpen(!isProposalOptionDropdownOpen)}
                                  className={`w-full px-5 py-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                                    isProposalOptionDropdownOpen 
                                      ? "bg-white dark:bg-slate-900 border-[#1C64F2] ring-2 ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                                      : "bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                  }`}
                                >
                                  {isProposalOptionDropdownOpen ? (
                                    <div className="flex items-center gap-2 w-full">
                                      <Search className="w-4 h-4 text-[#1C64F2]" />
                                      <input 
                                        type="text" 
                                        autoFocus
                                        placeholder="Type or select proposal option..." 
                                        value={proposalOptionSearchTerm}
                                        onChange={(e) => {
                                          setProposalOptionSearchTerm(e.target.value);
                                          setSelectedProposalOption(e.target.value);
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        className="bg-transparent border-none focus:outline-none text-sm font-semibold w-full placeholder:text-slate-400 dark:text-white"
                                      />
                                    </div>
                                  ) : (
                                    <span className="font-semibold text-sm">{selectedProposalOption}</span>
                                  )}
                                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isProposalOptionDropdownOpen ? 'rotate-180' : ''}`} />
                                </div>

                                <AnimatePresence>
                                  {isProposalOptionDropdownOpen && (
                                    <motion.div 
                                      initial={{ opacity: 0, y: -5 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -5 }}
                                      className="absolute z-50 top-[calc(100%+8px)] left-0 w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden"
                                    >
                                      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Choose proposal type</span>
                                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                          {availableProposalOptions.length}
                                        </span>
                                      </div>
                                      <div className="p-2 flex flex-col gap-1 max-h-60 overflow-y-auto">
                                        {availableProposalOptions
                                          .filter(o => o.toLowerCase().includes(proposalOptionSearchTerm.toLowerCase()))
                                          .map((opt) => (
                                          <div 
                                            key={opt}
                                            onClick={() => {
                                              setSelectedProposalOption(opt);
                                              setIsProposalOptionDropdownOpen(false);
                                              setProposalOptionSearchTerm("");
                                            }}
                                            className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer text-sm font-bold transition-all ${
                                              selectedProposalOption === opt 
                                                ? "bg-[#1C64F2] text-white shadow-md shadow-blue-500/20" 
                                                : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                                            }`}
                                          >
                                            <span>{opt}</span>
                                            {selectedProposalOption === opt && <Check className="w-4 h-4 text-white" />}
                                          </div>
                                        ))}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>

                            {/* Validity Dropdown */}
                            <div className="flex flex-col gap-2 relative">
                              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase">Validity (days)</label>
                              <div className="relative">
                                <div 
                                  onClick={() => setIsValidityDropdownOpen(!isValidityDropdownOpen)}
                                  className={`w-full px-5 py-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                                    isValidityDropdownOpen 
                                      ? "bg-white dark:bg-slate-900 border-[#1C64F2] ring-2 ring-[#1C64F2]/50 text-slate-900 dark:text-white" 
                                      : "bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                  }`}
                                >
                                  {isValidityDropdownOpen ? (
                                    <div className="flex items-center gap-2 w-full">
                                      <Search className="w-4 h-4 text-[#1C64F2]" />
                                      <input 
                                        type="text" 
                                        autoFocus
                                        placeholder="Type or select days..." 
                                        value={validitySearchTerm}
                                        onChange={(e) => {
                                          setValiditySearchTerm(e.target.value);
                                          setSelectedValidity(e.target.value);
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        className="bg-transparent border-none focus:outline-none text-sm font-semibold w-full placeholder:text-slate-400 dark:text-white"
                                      />
                                    </div>
                                  ) : (
                                    <span className="font-semibold text-sm">{selectedValidity} Days</span>
                                  )}
                                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isValidityDropdownOpen ? 'rotate-180' : ''}`} />
                                </div>

                                <AnimatePresence>
                                  {isValidityDropdownOpen && (
                                    <motion.div 
                                      initial={{ opacity: 0, y: -5 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -5 }}
                                      className="absolute z-50 top-[calc(100%+8px)] left-0 w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden"
                                    >
                                      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Select quote validity window</span>
                                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                          {availableValidities.length}
                                        </span>
                                      </div>
                                      <div className="p-2 flex flex-col gap-1 max-h-60 overflow-y-auto">
                                        {availableValidities
                                          .filter(v => v.includes(validitySearchTerm))
                                          .map((days) => (
                                          <div 
                                            key={days}
                                            onClick={() => {
                                              setSelectedValidity(days);
                                              setIsValidityDropdownOpen(false);
                                              setValiditySearchTerm("");
                                            }}
                                            className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer text-sm font-bold transition-all ${
                                              selectedValidity === days 
                                                ? "bg-[#1C64F2] text-white shadow-md shadow-blue-500/20" 
                                                : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                                            }`}
                                          >
                                            <span>{days} Days</span>
                                            {selectedValidity === days && <Check className="w-4 h-4 text-white" />}
                                          </div>
                                        ))}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase">Subsidy (₹)</label>
                              <input type="number" placeholder="0" className="w-full px-5 py-3.5 rounded-2xl bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-semibold transition-all" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Scaling Rules Card */}
                      <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-6 md:p-10 shadow-sm">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-6 mb-8">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 flex items-center justify-center">
                              <FileEdit className="w-6 h-6" />
                            </div>
                            <div>
                              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Scaling Rules</h2>
                              <p className="text-sm text-slate-500 font-medium">Configure equipment scaling factors per reference capacity.</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setScalingRules([...scalingRules, { id: Date.now(), scaleBy: "Per panel" }])}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400 font-bold text-sm transition-colors"
                          >
                            <Plus className="w-4 h-4" /> Add rule
                          </button>
                        </div>
                        
                        <div className="space-y-8">
                          {scalingRules.map((rule, idx) => (
                            <div key={rule.id} className={`grid grid-cols-2 md:grid-cols-4 gap-6 ${idx !== scalingRules.length - 1 ? 'border-b border-slate-100 dark:border-slate-800 pb-8' : ''}`}>
                              <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Category</label>
                                <input type="text" placeholder="module" className="w-full px-4 py-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                              </div>
                              <div className="flex flex-col gap-2 col-span-2">
                                <label className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Item / specification</label>
                                <input type="text" placeholder="Describe specification..." className="w-full px-4 py-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                              </div>
                              <div className="flex flex-col gap-2 relative">
                                <label className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Scale by</label>
                                <div className="relative">
                                  <div 
                                    onClick={() => setOpenScaleByDropdown(openScaleByDropdown === rule.id ? null : rule.id)}
                                    className={`w-full px-4 py-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                                      openScaleByDropdown === rule.id 
                                        ? "bg-white dark:bg-slate-900 border-indigo-500 ring-2 ring-indigo-500/50 text-slate-900 dark:text-white" 
                                        : "bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                    }`}
                                  >
                                    {openScaleByDropdown === rule.id ? (
                                      <div className="flex items-center gap-2 w-full">
                                        <Search className="w-4 h-4 text-indigo-500" />
                                        <input 
                                          type="text" 
                                          autoFocus
                                          placeholder="Type to search..." 
                                          value={scaleBySearchTerm}
                                          onChange={(e) => setScaleBySearchTerm(e.target.value)}
                                          onClick={(e) => e.stopPropagation()}
                                          className="bg-transparent border-none focus:outline-none text-sm font-semibold w-full placeholder:text-slate-400 dark:text-white"
                                        />
                                      </div>
                                    ) : (
                                      <span className="font-semibold text-sm">{rule.scaleBy || "Per panel"}</span>
                                    )}
                                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openScaleByDropdown === rule.id ? 'rotate-180' : ''}`} />
                                  </div>

                                  <AnimatePresence>
                                    {openScaleByDropdown === rule.id && (
                                      <motion.div 
                                        initial={{ opacity: 0, y: -5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -5 }}
                                        className="absolute z-50 top-[calc(100%+8px)] left-0 w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden min-w-[200px]"
                                      >
                                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Choose an option</span>
                                          <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                            {scaleByOptions.length}
                                          </span>
                                        </div>
                                        <div className="p-2 flex flex-col gap-1 max-h-60 overflow-y-auto">
                                          {scaleByOptions
                                            .filter(opt => opt.toLowerCase().includes(scaleBySearchTerm.toLowerCase()))
                                            .map((opt) => (
                                            <div 
                                              key={opt}
                                              onClick={() => {
                                                setScalingRules(scalingRules.map(r => r.id === rule.id ? { ...r, scaleBy: opt } : r));
                                                setOpenScaleByDropdown(null);
                                                setScaleBySearchTerm("");
                                              }}
                                              className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer text-sm font-bold transition-all ${
                                                rule.scaleBy === opt 
                                                  ? "bg-[#1C64F2] text-white shadow-md shadow-blue-500/20" 
                                                  : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                                              }`}
                                            >
                                              {opt}
                                              {rule.scaleBy === opt && <Check className="w-4 h-4 text-white" />}
                                            </div>
                                          ))}
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              </div>
                              
                              <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Factor</label>
                                <input type="number" placeholder="1" className="w-full px-4 py-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                              </div>
                              <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Minimum</label>
                                <input type="number" placeholder="1" className="w-full px-4 py-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                              </div>
                              <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Unit</label>
                                <input type="text" placeholder="pcs" className="w-full px-4 py-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                              </div>
                              <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Unit price (₹)</label>
                                <input type="number" placeholder="0.00" className="w-full px-4 py-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                              </div>

                              <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">GST %</label>
                                <input type="number" placeholder="5" className="w-full px-4 py-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                              </div>
                              <div className="flex flex-col gap-2 col-span-2">
                                <label className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">HSN / SAC</label>
                                <input type="text" placeholder="HSN code..." className="w-full px-4 py-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                              </div>
                              <div className="flex items-end justify-end pb-1 w-full">
                                <button 
                                  onClick={() => setScalingRules(scalingRules.filter(r => r.id !== rule.id))}
                                  className="flex items-center justify-center w-12 h-12 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-colors"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>
                              
                              <div className="flex flex-col gap-2 col-span-2 md:col-span-4 mt-2">
                                <label className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Brands, equipment specifications and scope</label>
                                <textarea rows={4} placeholder="Detailed specification text..." className="w-full px-5 py-4 rounded-2xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/50 text-slate-900 dark:text-white font-medium resize-y transition-all" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Terms Card */}
                      <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-6 md:p-10 shadow-sm mb-12">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-6 mb-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-900/20 text-amber-600 flex items-center justify-center">
                              <FileText className="w-6 h-6" />
                            </div>
                            <div>
                              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Warranty & Terms</h2>
                              <p className="text-sm text-slate-500 font-medium">Payment conditions, timelines, and warranty details.</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setTerms([...terms, { id: Date.now(), text: "" }])}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/30 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-400 font-bold text-sm transition-colors"
                          >
                            <Plus className="w-4 h-4" /> Add term
                          </button>
                        </div>

                        <div className="space-y-4 mb-6">
                          {terms.map((term) => (
                            <div key={term.id} className="flex gap-4 items-start">
                              <textarea 
                                rows={2} 
                                placeholder="Enter term conditions..." 
                                className="w-full px-5 py-4 rounded-2xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/50 text-slate-900 dark:text-white font-medium resize-y transition-all" 
                              />
                              <button 
                                onClick={() => setTerms(terms.filter(t => t.id !== term.id))}
                                className="mt-1 flex items-center justify-center w-12 h-12 shrink-0 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-colors"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          ))}
                        </div>

                        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                            <span className="font-bold text-slate-800 dark:text-slate-200">Note: </span>
                            Customer details, bank account, and signatures come automatically from your saved business records. Editing a draft does not change quotations already issued.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row items-center justify-end gap-6 shrink-0">
                      <span className="text-sm text-slate-500 font-medium">Publish freezes this version. Future edits start a new revision.</span>
                      <button 
                        onClick={handleSaveTemplate}
                        disabled={isSavingTemplate}
                        className="px-7 py-3.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {isSavingTemplate ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Saving...
                          </>
                        ) : (
                          "Save draft changes"
                        )}
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
