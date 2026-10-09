"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, Plus, Receipt, Search, Clock, PieChart, 
  IndianRupee, X, Calendar, Upload, CheckCircle2, Trash2, Filter
} from "lucide-react";
import Link from "next/link";

interface ExpenseItem {
  id: string;
  vendor: string;
  category: "Materials" | "Logistics" | "Software" | "Labor & Crew" | "Utilities" | "Permits & Fees" | "Marketing" | "Other";
  date: string;
  amount: number;
  status: "Approved" | "Pending" | "Rejected";
  notes?: string;
  paymentMethod?: string;
  receiptName?: string;
}

const DEFAULT_EXPENSES: ExpenseItem[] = [
  { 
    id: "EXP-890", 
    vendor: "SolarPanels India Ltd.", 
    category: "Materials", 
    date: "2026-10-01", 
    amount: 850000, 
    status: "Approved",
    paymentMethod: "Bank Transfer",
    notes: "Batch order of 540W Tier-1 bifacial panels"
  },
  { 
    id: "EXP-889", 
    vendor: "FastTrack Transports", 
    category: "Logistics", 
    date: "2026-09-29", 
    amount: 45000, 
    status: "Pending",
    paymentMethod: "UPI",
    notes: "Freight charges for rooftop shipment to Kolkata site"
  },
  { 
    id: "EXP-888", 
    vendor: "AutoCAD Subscription", 
    category: "Software", 
    date: "2026-09-28", 
    amount: 12500, 
    status: "Approved",
    paymentMethod: "Corporate Card",
    notes: "Quarterly CAD & PVsyst team licenses"
  },
];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<ExpenseItem[]>(DEFAULT_EXPENSES);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptFile, setReceiptFile] = useState<string>("");

  const [formData, setFormData] = useState({
    vendor: "",
    category: "Materials" as ExpenseItem["category"],
    amount: "",
    date: new Date().toISOString().split("T")[0],
    status: "Approved" as ExpenseItem["status"],
    paymentMethod: "Bank Transfer",
    notes: ""
  });

  // Load from localStorage on mount
  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const saved = localStorage.getItem("solarx_expenses");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setExpenses(parsed);
            return;
          }
        }
        localStorage.setItem("solarx_expenses", JSON.stringify(DEFAULT_EXPENSES));
      } catch (err) {
        console.error("Failed to load expenses from localStorage", err);
      }
    });
  }, []);

  // Save changes to localStorage helper
  const persistExpenses = (newList: ExpenseItem[]) => {
    setExpenses(newList);
    try {
      localStorage.setItem("solarx_expenses", JSON.stringify(newList));
    } catch (err) {
      console.error("Failed to persist expenses", err);
    }
  };

  const handleOpenModal = () => {
    setFormData({
      vendor: "",
      category: "Materials",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      status: "Approved",
      paymentMethod: "Bank Transfer",
      notes: ""
    });
    setReceiptFile("");
    setIsModalOpen(true);
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vendor.trim() || !formData.amount) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const generatedId = `EXP-${Math.floor(100 + Math.random() * 900)}`;
      const newEntry: ExpenseItem = {
        id: generatedId,
        vendor: formData.vendor.trim(),
        category: formData.category,
        date: formData.date || new Date().toISOString().split("T")[0],
        amount: Math.abs(parseFloat(formData.amount)) || 0,
        status: formData.status,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes.trim(),
        receiptName: receiptFile || undefined
      };

      const updated = [newEntry, ...expenses];
      persistExpenses(updated);

      setIsSubmitting(false);
      setIsModalOpen(false);
    }, 400);
  };

  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter(item => item.id !== id);
    persistExpenses(updated);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setReceiptFile(e.target.files[0].name);
    }
  };

  // Metric Computations
  const totalAmount = expenses.reduce((sum, item) => sum + item.amount, 0);
  const pendingAmount = expenses
    .filter(item => item.status === "Pending")
    .reduce((sum, item) => sum + item.amount, 0);

  // Group by category to find largest
  const categoryTotals: Record<string, number> = {};
  expenses.forEach(item => {
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
  });
  let largestCategoryName = "Materials";
  let maxCatSpend = 0;
  Object.entries(categoryTotals).forEach(([cat, val]) => {
    if (val > maxCatSpend) {
      maxCatSpend = val;
      largestCategoryName = cat;
    }
  });

  // Filtered List
  const filteredExpenses = expenses.filter(item => {
    const matchesSearch = 
      item.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
    const matchesStatus = statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categoriesList = [
    "Materials", 
    "Logistics", 
    "Software", 
    "Labor & Crew", 
    "Utilities", 
    "Permits & Fees", 
    "Marketing", 
    "Other"
  ];

  return (
    <div className="p-6 lg:p-8 font-sans max-w-[1400px] mx-auto min-h-screen space-y-6">
      
      {/* Back Navigation */}
      <Link 
        href="/business/finance-accounts" 
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#1C64F2] transition-colors group"
      >
        <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        Back to Finance
      </Link>

      {/* Header Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden"
      >
        <div className="relative z-10">
          <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-2">
            EXPENSE MANAGEMENT
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
            Expenses
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
            Track material costs, operational expenses, and vendor payouts in real-time.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <button 
            onClick={handleOpenModal}
            className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-all transform hover:scale-105 active:scale-95"
          >
            <Plus className="w-5 h-5" /> Log Expense
          </button>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Expenses */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Total Recorded Expenses</div>
            <div className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white">
              ₹{totalAmount.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-500 mt-1">{expenses.length} total transactions logged</div>
          </div>
          <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-2xl flex items-center justify-center shrink-0">
            <IndianRupee className="w-7 h-7" />
          </div>
        </motion.div>

        {/* Pending Approvals */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Pending Approvals</div>
            <div className="text-2xl lg:text-3xl font-extrabold text-amber-600 dark:text-amber-500">
              ₹{pendingAmount.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {expenses.filter(e => e.status === "Pending").length} waiting for sign-off
            </div>
          </div>
          <div className="w-14 h-14 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
            <Clock className="w-7 h-7" />
          </div>
        </motion.div>

        {/* Largest Category */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.3 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Largest Category</div>
            <div className="text-2xl lg:text-3xl font-extrabold text-[#1C64F2] truncate max-w-[200px]">
              {largestCategoryName}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              ₹{maxCatSpend.toLocaleString('en-IN')} allocated
            </div>
          </div>
          <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0">
            <PieChart className="w-7 h-7" />
          </div>
        </motion.div>
      </div>

      {/* Table Area */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.4 }} 
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        
        {/* Table Filters & Search */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by vendor, reference or note..." 
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 font-medium text-slate-900 dark:text-white placeholder:text-slate-400 transition-all" 
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Category:</span>
              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 cursor-pointer"
              >
                <option value="All">All Categories</option>
                {categoriesList.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status:</span>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 dark:bg-slate-800/40 text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Expense ID</th>
                <th className="px-6 py-4">Vendor / Payee</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Payment Date</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-[#1C64F2] flex items-center justify-center font-bold text-xs shrink-0">
                          <Receipt className="w-4 h-4" />
                        </div>
                        <div>
                          <span>{exp.id}</span>
                          {exp.paymentMethod && (
                            <div className="text-[10px] text-slate-400 font-normal">{exp.paymentMethod}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 dark:text-slate-100">{exp.vendor}</div>
                      {exp.notes && (
                        <div className="text-xs text-slate-400 truncate max-w-xs">{exp.notes}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {exp.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600 dark:text-slate-400">
                      {exp.date}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-base text-slate-900 dark:text-white">
                      ₹{exp.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 text-xs font-bold rounded-full ${
                        exp.status === 'Approved' 
                          ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50' 
                          : exp.status === 'Pending'
                          ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50'
                          : 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50'
                      }`}>
                        {exp.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDeleteExpense(exp.id)}
                        title="Delete expense entry"
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-sm">
                    No expense records matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Log Expense Modal Overlay */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl w-full max-w-xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="p-6 sm:p-8">
                {/* Modal Header */}
                <div className="flex items-center justify-between pb-5 border-b border-slate-100 dark:border-slate-800 mb-6">
                  <div>
                    <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-1">RECORD OUTFLOW</div>
                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      Log New Expense
                    </h2>
                  </div>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Form */}
                <form onSubmit={handleSaveExpense} className="space-y-4">
                  {/* Vendor / Payee */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Vendor / Payee <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="e.g. Waaree Energies or Local Fleet Services"
                      value={formData.vendor}
                      onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium"
                    />
                  </div>

                  {/* Category & Amount in 2 Cols */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Expense Category
                      </label>
                      <select 
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value as ExpenseItem["category"] })}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium cursor-pointer"
                      >
                        {categoriesList.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Amount (₹) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          required
                          type="number"
                          placeholder="e.g. 45000"
                          min="1"
                          step="any"
                          value={formData.amount}
                          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Date & Payment Method */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Expense Date
                      </label>
                      <div className="relative">
                        <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input 
                          type="date"
                          value={formData.date}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium appearance-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Payment Method
                      </label>
                      <select 
                        value={formData.paymentMethod}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium cursor-pointer"
                      >
                        <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                        <option value="UPI">UPI</option>
                        <option value="Corporate Card">Corporate Card</option>
                        <option value="Cash / Petty Cash">Cash / Petty Cash</option>
                        <option value="Cheque">Cheque</option>
                      </select>
                    </div>
                  </div>

                  {/* Status Selection */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Approval Status
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {(["Approved", "Pending", "Rejected"] as const).map(statusChoice => (
                        <button
                          key={statusChoice}
                          type="button"
                          onClick={() => setFormData({ ...formData, status: statusChoice })}
                          className={`py-2.5 px-3 rounded-2xl text-xs font-bold border transition-all ${
                            formData.status === statusChoice
                              ? statusChoice === "Approved"
                                ? "bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/20"
                                : statusChoice === "Pending"
                                ? "bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20"
                                : "bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/20"
                              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                          }`}
                        >
                          {statusChoice}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Notes / Description */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Reference / Memo (Optional)
                    </label>
                    <textarea 
                      rows={2}
                      placeholder="Project reference, bill number, or reason for expense..."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium resize-none"
                    />
                  </div>

                  {/* Receipt Upload (Simulation) */}
                  <div className="pt-1">
                    <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer text-xs font-bold text-slate-500 dark:text-slate-400 transition-colors">
                      <Upload className="w-4 h-4 text-[#1C64F2]" />
                      <span>{receiptFile ? `Attached: ${receiptFile}` : "Attach Invoice or Receipt (PDF, PNG, JPG)"}</span>
                      <input 
                        type="file" 
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        className="hidden" 
                      />
                    </label>
                  </div>

                  {/* Modal Footer Actions */}
                  <div className="pt-4 flex items-center gap-3">
                    <button 
                      type="button" 
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-3.5 rounded-full font-bold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="flex-1 py-3.5 rounded-full font-bold text-white bg-[#1C64F2] hover:bg-blue-700 shadow-lg shadow-blue-500/25 text-sm transition-all transform hover:scale-105 active:scale-95 disabled:opacity-75 disabled:hover:scale-100"
                    >
                      {isSubmitting ? "Logging..." : "Confirm & Save"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}