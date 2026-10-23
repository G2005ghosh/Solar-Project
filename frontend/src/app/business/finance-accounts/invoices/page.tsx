"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Plus, Send, Save, Trash2, Calendar, FileText, User, Building2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface LineItem {
  id: number;
  description: string;
  qty: number;
  rate: number;
  tax: number;
}

export default function CreateInvoicePage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  
  const [items, setItems] = useState<LineItem[]>([
    { id: 1, description: "5kW Solar Grid-Tie System Installation", qty: 1, rate: 350000, tax: 12 }
  ]);

  const subtotal = items.reduce((sum, item) => sum + (item.qty * item.rate), 0);
  const taxTotal = items.reduce((sum, item) => sum + ((item.qty * item.rate) * (item.tax / 100)), 0);
  const total = subtotal + taxTotal;

  const addItem = () => {
    setItems([...items, { id: Date.now(), description: "", qty: 1, rate: 0, tax: 12 }]);
  };

  const removeItem = (id: number) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const updateItem = (id: number, field: keyof LineItem, value: string | number) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const [customerName, setCustomerName] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-001");
  const [invoiceDate, setInvoiceDate] = useState("2026-10-03");
  const [dueDate, setDueDate] = useState("2026-10-17");

  const saveToLedger = (status: "Draft" | "Sent") => {
    const newInvoice = {
      id: invoiceNumber,
      customer: customerName || "Unnamed Customer",
      amount: total,
      dueDate,
      status
    };
    
    const existing = JSON.parse(sessionStorage.getItem("apnasolar_invoices") || "[]");
    sessionStorage.setItem("apnasolar_invoices", JSON.stringify([newInvoice, ...existing]));
  };

  const handleSaveDraft = () => {
    setIsSaving(true);
    setTimeout(() => {
      saveToLedger("Draft");
      setIsSaving(false);
      router.push("/business/finance-accounts");
    }, 1200);
  };

  const handleSendInvoice = () => {
    setIsSending(true);
    setTimeout(() => {
      saveToLedger("Sent");
      setIsSending(false);
      router.push("/business/finance-accounts");
    }, 1500);
  };

  return (
    <div className="p-6 lg:p-8 font-sans max-w-[1400px] mx-auto min-h-screen space-y-6">
      
      {/* Back Navigation */}
      <Link 
        href="/business/finance-accounts" 
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#1C64F2] transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Finance
      </Link>

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 shadow-sm"
      >
        <div>
          <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-2">ACCOUNTS RECEIVABLE</div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-1">Create Invoice</h1>
          <p className="text-slate-500 text-sm">Generate a professional tax invoice and send it directly to your customer.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSaveDraft}
            disabled={isSaving || isSending}
            className="px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isSaving ? "Saving..." : "Save Draft"}
          </button>
          <button 
            onClick={handleSendInvoice}
            disabled={isSaving || isSending}
            className="px-7 py-3 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isSending ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Send className="w-4 h-4" />
            )}
            {isSending ? "Sending..." : "Send Invoice"}
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Column: Form Details */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Billing & Invoice Details Card */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#1C64F2]" /> Invoice Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Customer Section */}
              <div className="space-y-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Billed To (Customer)</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Search or enter customer name..." 
                      className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-medium" 
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Billing Address</label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-4 w-4 h-4 text-slate-400" />
                    <textarea rows={3} placeholder="Customer address..." className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-medium resize-none" />
                  </div>
                </div>
              </div>

              {/* Invoice Meta Section */}
              <div className="space-y-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Invoice Number</label>
                  <input 
                    type="text" 
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-bold" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Invoice Date</label>
                    <div className="relative">
                      <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <input 
                        type="date" 
                        value={invoiceDate}
                        onChange={(e) => setInvoiceDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-medium appearance-none" 
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Due Date</label>
                    <div className="relative">
                      <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <input 
                        type="date" 
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-medium appearance-none" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Line Items Card */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Itemized Bill</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <th className="pb-4 w-[45%]">Item Description</th>
                    <th className="pb-4 w-[15%]">Qty</th>
                    <th className="pb-4 w-[20%]">Rate (₹)</th>
                    <th className="pb-4 w-[10%]">Tax %</th>
                    <th className="pb-4 w-[10%]"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                  {items.map((item) => (
                    <tr key={item.id} className="group">
                      <td className="py-4 pr-4">
                        <input type="text" value={item.description} onChange={(e) => updateItem(item.id, 'description', e.target.value)} placeholder="Enter item description" className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-sm font-medium" />
                      </td>
                      <td className="py-4 pr-4">
                        <input type="number" value={item.qty} onChange={(e) => updateItem(item.id, 'qty', Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-sm font-medium" />
                      </td>
                      <td className="py-4 pr-4">
                        <input type="number" value={item.rate} onChange={(e) => updateItem(item.id, 'rate', Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-sm font-medium" />
                      </td>
                      <td className="py-4 pr-4">
                        <select value={item.tax} onChange={(e) => updateItem(item.id, 'tax', Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-sm font-medium appearance-none cursor-pointer">
                          <option value={0}>0%</option>
                          <option value={5}>5%</option>
                          <option value={12}>12%</option>
                          <option value={18}>18%</option>
                        </select>
                      </td>
                      <td className="py-4 text-right">
                        <button onClick={() => removeItem(item.id)} className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-xl transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button onClick={addItem} className="mt-4 flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#1C64F2] font-bold text-sm transition-colors">
              <Plus className="w-4 h-4" /> Add Line Item
            </button>
          </motion.div>

        </div>

        {/* Right Column: Summary / Preview */}
        <div className="xl:col-span-1">
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-slate-900 rounded-[32px] p-8 shadow-xl sticky top-6 text-white">
            <h3 className="text-lg font-bold text-slate-100 mb-6 border-b border-slate-700 pb-4">Invoice Summary</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-medium">Subtotal</span>
                <span className="font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-medium">Total Tax (GST)</span>
                <span className="font-semibold text-emerald-400">+ ₹{taxTotal.toLocaleString('en-IN')}</span>
              </div>
              
              <div className="pt-6 mt-4 border-t border-slate-700">
                <div className="flex justify-between items-end">
                  <span className="text-slate-300 font-bold">Total Amount</span>
                  <span className="text-3xl font-extrabold text-[#1C64F2] drop-shadow-sm">
                    ₹{total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <button 
                onClick={handleSendInvoice}
                disabled={isSaving || isSending}
                className="w-full py-4 rounded-2xl bg-[#1C64F2] hover:bg-blue-600 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {isSending ? "Generating..." : "Generate & Send Now"}
              </button>
              <button 
                onClick={() => window.print()}
                className="w-full py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm transition-all flex items-center justify-center gap-2 border border-slate-700"
              >
                <FileText className="w-4 h-4" /> Preview PDF
              </button>
            </div>
            
            <p className="text-xs text-slate-500 text-center mt-6">
              Invoices are automatically saved to your ledger.
            </p>
          </motion.div>
        </div>

      </div>
    </div>
  );
}