"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ArrowLeft, Zap, Shield, Sparkles, Building2, CreditCard, X, Loader2, Download, AlertTriangle, FileText } from "lucide-react";

export default function SubscriptionPage() {
  const [isDowngradeModalOpen, setIsDowngradeModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [showInvoices, setShowInvoices] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDowngrade = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsDowngradeModalOpen(false);
      alert("Downgrade requested. A representative will contact you shortly.");
    }, 1500);
  };

  const handleContact = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsContactModalOpen(false);
      alert("Sales request sent! We will be in touch within 24 hours.");
    }, 1500);
  };

  const invoices = [
    { id: "INV-2026-11", date: "Nov 01, 2026", amount: "₹14,999", status: "Paid" },
    { id: "INV-2026-10", date: "Oct 01, 2026", amount: "₹14,999", status: "Paid" },
    { id: "INV-2026-09", date: "Sep 01, 2026", amount: "₹14,999", status: "Paid" },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-6xl mx-auto">
        <Link href="/business/settings">
          <button className="flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-sm font-semibold mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Settings
          </button>
        </Link>
        
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center"
        >
          <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Manage Subscription
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-3 text-lg">
            Choose the perfect plan for your solar business operations.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Pro Plan */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-slate-900 rounded-[32px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col"
          >
            <div className="mb-6">
              <Zap className="w-8 h-8 text-slate-400 mb-4" />
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Professional</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">For growing solar installers.</p>
            </div>
            <div className="mb-6">
              <p className="text-4xl font-black text-slate-900 dark:text-white">₹4,999<span className="text-base text-slate-500 font-medium">/mo</span></p>
            </div>
            <ul className="space-y-4 mb-8 flex-1">
              {['Up to 5 Team Members', '100 Active Projects', 'Basic Quoting Tool', 'Standard Support'].map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">{feature}</span>
                </li>
              ))}
            </ul>
            <button onClick={() => setIsDowngradeModalOpen(true)} className="w-full py-3 rounded-full border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:border-blue-600 hover:text-blue-600 transition-colors">
              Downgrade
            </button>
          </motion.div>

          {/* Enterprise Plan (Current) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-slate-900 dark:bg-slate-800 rounded-[32px] p-8 border border-blue-500/30 shadow-2xl relative flex flex-col overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/20 to-purple-500/20 blur-3xl rounded-full" />
            
            <div className="absolute top-6 right-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold border border-blue-500/20">
                <Sparkles className="w-3.5 h-3.5" /> Current Plan
              </div>
            </div>

            <div className="mb-6 relative z-10">
              <Building2 className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="text-xl font-bold text-white">Enterprise Operations</h3>
              <p className="text-slate-400 text-sm mt-1">Full suite for large scale EPCs.</p>
            </div>
            <div className="mb-6 relative z-10">
              <p className="text-4xl font-black text-white">₹14,999<span className="text-base text-slate-400 font-medium">/mo</span></p>
            </div>
            <ul className="space-y-4 mb-8 flex-1 relative z-10">
              {['Unlimited Team Members', 'Unlimited Projects', 'Advanced AI Site Designer', 'Priority 24/7 Support', 'Custom Integrations'].map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <span className="text-sm text-slate-300 font-medium">{feature}</span>
                </li>
              ))}
            </ul>
            <button disabled className="w-full py-3 rounded-full bg-white/10 text-white font-bold cursor-default relative z-10">
              Active Plan
            </button>
          </motion.div>

          {/* Custom Plan */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-slate-900 rounded-[32px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col"
          >
            <div className="mb-6">
              <Shield className="w-8 h-8 text-slate-400 mb-4" />
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Custom Network</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">For national franchises and networks.</p>
            </div>
            <div className="mb-6">
              <p className="text-4xl font-black text-slate-900 dark:text-white">Let's Talk</p>
            </div>
            <ul className="space-y-4 mb-8 flex-1">
              {['Dedicated Account Manager', 'White-labeling Options', 'On-premise Deployment', 'SLA Guarantee'].map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">{feature}</span>
                </li>
              ))}
            </ul>
            <button onClick={() => setIsContactModalOpen(true)} className="w-full py-3 rounded-full border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:border-slate-900 hover:text-slate-900 dark:hover:border-white dark:hover:text-white transition-colors">
              Contact Sales
            </button>
          </motion.div>
        </div>

        {/* Invoices Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
        >
          <div className="p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-100 dark:border-slate-700">
                <CreditCard className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">Billing History & Invoices</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Download past invoices for your accounting team.</p>
              </div>
            </div>
            <button 
              onClick={() => setShowInvoices(!showInvoices)} 
              className="px-6 py-2.5 rounded-full border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:border-[#1C64F2] hover:text-[#1C64F2] transition-colors whitespace-nowrap"
            >
              {showInvoices ? 'Hide Invoices' : 'View Past Invoices'}
            </button>
          </div>

          <AnimatePresence>
            {showInvoices && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-slate-100 dark:border-slate-800"
              >
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {invoices.map((inv) => (
                    <div key={inv.id} className="p-6 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-sm">{inv.id}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{inv.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="font-bold text-slate-900 dark:text-white text-sm">{inv.amount}</p>
                          <p className="text-xs text-emerald-500 font-semibold">{inv.status}</p>
                        </div>
                        <button className="text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 p-2 rounded-lg transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {/* Downgrade Modal */}
        {isDowngradeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsDowngradeModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="p-6 text-center space-y-4">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-500 rounded-full flex items-center justify-center mx-auto mb-2">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Confirm Downgrade</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Downgrading to the Professional plan will limit your team to 5 members and 100 active projects. Any data over these limits will become read-only.
                </p>
              </div>
              <form onSubmit={handleDowngrade} className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                <button type="button" onClick={() => setIsDowngradeModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                  Cancel
                </button>
                <button disabled={isSubmitting} type="submit" className="flex items-center justify-center min-w-[140px] gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-red-400 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg shadow-red-500/25 transition-all">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Yes, Downgrade'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Contact Sales Modal */}
        {isContactModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsContactModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-emerald-500" /> Contact Sales
                </h3>
                <button onClick={() => setIsContactModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleContact} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Expected Team Size</label>
                  <select required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all dark:text-white appearance-none cursor-pointer">
                    <option value="50">10 - 50 Users</option>
                    <option value="200">50 - 200 Users</option>
                    <option value="500">200+ Users</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">How can we help?</label>
                  <textarea required rows={4} placeholder="Tell us about your custom requirements, white-labeling needs, etc." className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all dark:text-white resize-none" />
                </div>
                
                <div className="pt-4 flex items-center justify-end gap-3">
                  <button type="button" onClick={() => setIsContactModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    Cancel
                  </button>
                  <button disabled={isSubmitting} type="submit" className="flex items-center justify-center min-w-[140px] gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg shadow-emerald-500/25 transition-all">
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Request'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
