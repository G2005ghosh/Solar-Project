"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Plus, CheckCircle, Landmark, Search, Calendar, MoreHorizontal } from "lucide-react";
import Link from "next/link";

interface Account {
  name: string;
  type: string;
  balance: number;
  date: string;
  hint: string;
}

export default function BankAndCashPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  
  // Form State
  const [formData, setFormData] = useState<Account>({
    name: "",
    type: "Bank",
    balance: 0,
    date: "2026-10-03",
    hint: ""
  });

  const handleSaveAccount = () => {
    // Only save if there's a name (basic validation)
    const newAccount = { ...formData, name: formData.name || "Business current account" };
    setAccounts([...accounts, newAccount]);
    setIsModalOpen(false);
    // Reset form for next time
    setFormData({ name: "", type: "Bank", balance: 0, date: "2026-10-03", hint: "" });
  };

  return (
    <div className="p-6 lg:p-8 font-sans max-w-[1400px] mx-auto min-h-screen space-y-6">
      
      {/* Back Navigation */}
      <Link 
        href="/business/finance-accounts" 
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#1C64F2] transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Finance & accounts
      </Link>

      {/* Header Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div>
          <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-2">
            BANK & CASH
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
            Your money, account by account
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
            Opening balances, money received and money paid. Each balance opens its account book.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] flex items-center justify-center hover:bg-blue-100 transition-colors shadow-sm border border-blue-100 dark:border-blue-800">
            <CheckCircle className="w-6 h-6" />
          </button>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105 active:scale-95"
          >
            <Plus className="w-5 h-5" /> Add account
          </button>
        </div>
      </motion.div>

      {/* Main Content Area (Conditional Empty State vs Populated List) */}
      {accounts.length === 0 ? (
        /* Empty State Card */
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-8 md:p-12 shadow-sm"
        >
          <div className="max-w-3xl">
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-3xl flex items-center justify-center mb-6 shadow-inner border border-blue-100 dark:border-blue-800">
              <Landmark className="w-8 h-8" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">
              Start with your bank or cash account
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg mb-8 leading-relaxed max-w-xl">
              Enter its opening balance once, then record transactions here. No project is required.
            </p>
            
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5" /> Add first account
            </button>
          </div>
        </motion.div>
      ) : (
        /* Populated Accounts Grid */
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2"
        >
          {accounts.map((acc, index) => (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              key={index}
              className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-2xl flex items-center justify-center shadow-inner border border-blue-100 dark:border-blue-800">
                    <Landmark className="w-7 h-7" />
                  </div>
                  <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 truncate">
                  {acc.name}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {acc.type} {acc.hint && `• ${acc.hint}`}
                </p>
                <div className="text-xs text-slate-400 mt-2">
                  Opened: {acc.date}
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Current Balance</span>
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  ₹{Number(acc.balance).toLocaleString('en-IN')}
                </span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Add Account Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            {/* Backdrop Blur */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
              onClick={() => setIsModalOpen(false)}
            />
            
            {/* Modal Content */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="w-full max-w-[900px] bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 pointer-events-auto"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Add bank or cash account
                  </h2>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm transition-colors"
                  >
                    Close
                  </button>
                </div>

                {/* Form Grid */}
                <div className="space-y-6">
                  {/* Row 1 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Account name</label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Business current account" 
                        className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium transition-shadow"
                      />
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Account type</label>
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <select 
                          value={formData.type}
                          onChange={(e) => setFormData({...formData, type: e.target.value})}
                          className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-medium appearance-none cursor-pointer transition-shadow"
                        >
                          <option value="Bank">Bank</option>
                          <option value="Cash">Cash</option>
                          <option value="Credit Card">Credit Card</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Opening balance (₹)</label>
                      <input 
                        type="number" 
                        value={formData.balance}
                        onChange={(e) => setFormData({...formData, balance: Number(e.target.value)})}
                        className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-bold transition-shadow" 
                      />
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Opening balance date</label>
                      <div className="relative">
                        <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input 
                          type="date" 
                          value={formData.date}
                          onChange={(e) => setFormData({...formData, date: e.target.value})}
                          className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-medium transition-shadow appearance-none" 
                        />
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Account hint (optional)</label>
                      <input 
                        type="text" 
                        value={formData.hint}
                        onChange={(e) => setFormData({...formData, hint: e.target.value})}
                        placeholder="Bank name · last four digits" 
                        className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium transition-shadow" 
                      />
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex items-center gap-3 mt-10">
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="px-7 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleSaveAccount}
                    className="px-7 py-3.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105 active:scale-95"
                  >
                    Save account
                  </button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}