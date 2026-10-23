"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, CreditCard, Send, Search, IndianRupee, 
  Calendar, CheckCircle2, Clock, Trash2, X
} from "lucide-react";
import Link from "next/link";

interface OutgoingPayment {
  id: string;
  payee: string;
  amount: number;
  method: "RTGS" | "NEFT" | "IMPS" | "UPI" | "Cheque" | "Corporate Card";
  date: string;
  status: "Processed" | "Pending" | "Failed";
  reference?: string;
  purpose?: string;
}

const DEFAULT_PAYMENTS: OutgoingPayment[] = [
  { 
    id: "TXN-0992", 
    payee: "Waaree Energies", 
    amount: 450000, 
    method: "RTGS", 
    date: "2026-10-02", 
    status: "Processed",
    reference: "UTR-HDFC-9988220",
    purpose: "Solar panels 540W supply settlement"
  },
  { 
    id: "TXN-0991", 
    payee: "Office Rent", 
    amount: 25000, 
    method: "UPI", 
    date: "2026-10-01", 
    status: "Processed",
    reference: "UPI-AXIS-009121",
    purpose: "October corporate headquarters lease"
  },
  { 
    id: "TXN-0990", 
    payee: "Polycab Wires", 
    amount: 45000, 
    method: "NEFT", 
    date: "2026-09-28", 
    status: "Pending",
    reference: "NEFT-PENDING-041",
    purpose: "DC cables consignment invoice"
  },
];

export default function PaymentsPage() {
  const [payments, setPayments] = useState<OutgoingPayment[]>(DEFAULT_PAYMENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    payee: "",
    amount: "",
    method: "NEFT" as OutgoingPayment["method"],
    date: new Date().toISOString().split("T")[0],
    status: "Processed" as OutgoingPayment["status"],
    reference: "",
    purpose: ""
  });

  // Load from sessionStorage on mount
  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const saved = sessionStorage.getItem("apnasolar_outgoing_payments");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setPayments(parsed);
            return;
          }
        }
        sessionStorage.setItem("apnasolar_outgoing_payments", JSON.stringify(DEFAULT_PAYMENTS));
      } catch (err) {
        console.error("Failed to load payments from sessionStorage", err);
      }
    });
  }, []);

  const persistPayments = (newList: OutgoingPayment[]) => {
    setPayments(newList);
    try {
      sessionStorage.setItem("apnasolar_outgoing_payments", JSON.stringify(newList));
    } catch (err) {
      console.error("Failed to persist outgoing payments", err);
    }
  };

  const handleOpenModal = () => {
    setFormData({
      payee: "",
      amount: "",
      method: "NEFT",
      date: new Date().toISOString().split("T")[0],
      status: "Processed",
      reference: "",
      purpose: ""
    });
    setIsModalOpen(true);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.payee.trim() || !formData.amount) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const generatedId = `TXN-${Math.floor(1000 + Math.random() * 9000)}`;
      const newPayment: OutgoingPayment = {
        id: generatedId,
        payee: formData.payee.trim(),
        amount: Math.abs(parseFloat(formData.amount)) || 0,
        method: formData.method,
        date: formData.date || new Date().toISOString().split("T")[0],
        status: formData.status,
        reference: formData.reference.trim() || `UTR-${Math.floor(1000000 + Math.random() * 9000000)}`,
        purpose: formData.purpose.trim() || undefined
      };

      const updated = [newPayment, ...payments];
      persistPayments(updated);

      setIsSubmitting(false);
      setIsModalOpen(false);
    }, 400);
  };

  const handleDeletePayment = (id: string) => {
    const updated = payments.filter(p => p.id !== id);
    persistPayments(updated);
  };

  // Metrics
  const totalDisbursed = payments
    .filter(p => p.status === "Processed")
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingDisbursements = payments
    .filter(p => p.status === "Pending")
    .reduce((sum, p) => sum + p.amount, 0);

  // Filtered List
  const filteredPayments = payments.filter(p => {
    const matchesSearch = 
      p.payee.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.reference && p.reference.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.purpose && p.purpose.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === "All" || p.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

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
            ACCOUNTS PAYABLE
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
            Outgoing Payments
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
            Track wire transfers, vendor payouts, and operational disbursements with bank verification.
          </p>
        </div>
        
        <div className="relative z-10 flex items-center gap-3">
          <button 
            onClick={handleOpenModal}
            className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-all transform hover:scale-105 active:scale-95"
          >
            <Send className="w-4 h-4" /> Issue Payment
          </button>
        </div>
      </motion.div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Total Disbursed</div>
            <div className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white">
              ₹{totalDisbursed.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-500 mt-1">{payments.filter(p => p.status === 'Processed').length} transfers cleared</div>
          </div>
          <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7" />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Pending Approvals</div>
            <div className="text-2xl lg:text-3xl font-extrabold text-amber-600 dark:text-amber-500">
              ₹{pendingDisbursements.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-500 mt-1">{payments.filter(p => p.status === 'Pending').length} in transit / approval</div>
          </div>
          <div className="w-14 h-14 bg-amber-50 dark:bg-amber-950/40 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
            <Clock className="w-7 h-7" />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.3 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Total Wire Transactions</div>
            <div className="text-2xl lg:text-3xl font-extrabold text-[#1C64F2]">
              {payments.length} Records
            </div>
            <div className="text-xs text-slate-500 mt-1">Direct RTGS / NEFT / UPI logs</div>
          </div>
          <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-2xl flex items-center justify-center shrink-0">
            <CreditCard className="w-7 h-7" />
          </div>
        </motion.div>
      </div>

      {/* Table Area */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.35 }} 
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recent Transactions</h2>
            <p className="text-xs text-slate-400 mt-0.5">Live outgoing wire transfers ledger</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search payee or UTR..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Processed">Processed</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 dark:bg-slate-800/40 text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">Payee / Purpose</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Method & UTR</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{payment.id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{payment.payee}</div>
                      {payment.purpose && (
                        <div className="text-xs text-slate-400 truncate max-w-xs">{payment.purpose}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                      {payment.date}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                        {payment.method}
                      </span>
                      {payment.reference && (
                        <div className="text-[11px] font-mono text-slate-400 mt-1">{payment.reference}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-base text-slate-900 dark:text-white">
                      ₹{payment.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full ${
                        payment.status === 'Processed' 
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50' 
                          : payment.status === 'Pending'
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50'
                          : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50'
                      }`}>
                        {payment.status === 'Processed' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDeletePayment(payment.id)}
                        title="Delete transaction"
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
                    No payment transactions matching your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Issue Payment Modal */}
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
                    <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-1">DISBURSEMENT</div>
                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      Issue Outgoing Payment
                    </h2>
                  </div>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSavePayment} className="space-y-4">
                  {/* Payee */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Payee / Vendor Name <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="e.g. Waaree Energies or Landlord Leasing Corp"
                      value={formData.payee}
                      onChange={(e) => setFormData({ ...formData, payee: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium"
                    />
                  </div>

                  {/* Amount & Method */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Amount (₹) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          required
                          type="number"
                          placeholder="e.g. 450000"
                          min="1"
                          step="any"
                          value={formData.amount}
                          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-bold"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Transfer Method
                      </label>
                      <select 
                        value={formData.method}
                        onChange={(e) => setFormData({ ...formData, method: e.target.value as OutgoingPayment["method"] })}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium cursor-pointer"
                      >
                        <option value="RTGS">RTGS (High Value Transfer)</option>
                        <option value="NEFT">NEFT Bank Transfer</option>
                        <option value="IMPS">IMPS Immediate Transfer</option>
                        <option value="UPI">UPI Instant Pay</option>
                        <option value="Cheque">Bank Cheque</option>
                        <option value="Corporate Card">Corporate Card</option>
                      </select>
                    </div>
                  </div>

                  {/* Date & Reference */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Disbursement Date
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
                        UTR / Transaction No. (Optional)
                      </label>
                      <input 
                        type="text"
                        placeholder="e.g. UTR-HDFC-9988220"
                        value={formData.reference}
                        onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium"
                      />
                    </div>
                  </div>

                  {/* Status Selection */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Payment Status
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {(["Processed", "Pending", "Failed"] as const).map(statusChoice => (
                        <button
                          key={statusChoice}
                          type="button"
                          onClick={() => setFormData({ ...formData, status: statusChoice })}
                          className={`py-2.5 px-3 rounded-2xl text-xs font-bold border transition-all ${
                            formData.status === statusChoice
                              ? statusChoice === "Processed"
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

                  {/* Purpose / Memo */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Purpose / Note
                    </label>
                    <textarea 
                      rows={2}
                      placeholder="e.g. Settlement for invoice #PO-102 or monthly utility bill..."
                      value={formData.purpose}
                      onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium resize-none"
                    />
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
                      {isSubmitting ? "Disbursing..." : "Confirm & Send"}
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