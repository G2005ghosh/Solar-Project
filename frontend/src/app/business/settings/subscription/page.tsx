"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, ArrowLeft, Zap, Shield, Sparkles, Building2, CreditCard } from "lucide-react";

export default function SubscriptionPage() {
  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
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
            <button className="w-full py-3 rounded-full border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:border-blue-600 hover:text-blue-600 transition-colors">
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
            <button className="w-full py-3 rounded-full border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:border-slate-900 hover:text-slate-900 dark:hover:border-white dark:hover:text-white transition-colors">
              Contact Sales
            </button>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200 dark:border-slate-800 p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-100 dark:border-slate-700">
              <CreditCard className="w-8 h-8 text-slate-400" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Billing History & Invoices</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Download past invoices for your accounting team.</p>
            </div>
          </div>
          <button className="px-6 py-2.5 rounded-full border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:border-[#1C64F2] hover:text-[#1C64F2] transition-colors whitespace-nowrap">
            View Past Invoices
          </button>
        </motion.div>
      </div>
    </div>
  );
}
