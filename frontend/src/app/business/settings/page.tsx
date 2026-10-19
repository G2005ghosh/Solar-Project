"use client";

import React, { useState, useSyncExternalStore, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Building2, Users, Bell, Shield, Wallet, Mail, 
  Save, Plus, MoreVertical, CheckCircle2, AlertCircle, Settings, Sparkles, X, Loader2, CreditCard
} from "lucide-react";

export default function SettingsPage() {
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const activeSubscription = useMemo(() => {
    if (!isMounted) return null;
    try {
      const stored = sessionStorage.getItem("solarx_active_subscription") || 
                     localStorage.getItem("solarx_active_subscription");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, [isMounted]);

  const [activeTab, setActiveTab] = useState("company");
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsInviteModalOpen(false);
      alert("Invitation sent successfully!");
    }, 1500);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsPaymentModalOpen(false);
      alert("Payment method updated successfully!");
    }, 1500);
  };

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentPassword.trim() || !newPassword.trim()) {
      alert("Please fill out both the current and new password fields.");
      return;
    }
    
    if (newPassword.length < 6) {
      alert("New password must be at least 6 characters long.");
      return;
    }

    setIsUpdatingPassword(true);
    setTimeout(() => {
      setIsUpdatingPassword(false);
      setCurrentPassword("");
      setNewPassword("");
      alert("Password updated securely!");
    }, 1500);
  };

  const tabs = [
    { id: "company", label: "Company Profile", icon: Building2 },
    { id: "team", label: "Team & Roles", icon: Users },
    { id: "billing", label: "Billing & Plans", icon: Wallet },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
          Settings & Preferences
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Manage your organization, team access, and billing details.
        </p>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar Navigation */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="w-full lg:w-64 flex-shrink-0"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-2 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id 
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400" 
                    : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? "text-blue-600 dark:text-blue-400" : "text-slate-400"}`} />
                {tab.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Main Content Area */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex-1"
        >
          {activeTab === "company" && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">Company Profile</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Update your business details and branding.</p>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="flex items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-800/50">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-blue-500/20">
                    SA
                  </div>
                  <div>
                    <button onClick={() => alert('Opening file picker to upload logo...')} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                      Upload Logo
                    </button>
                    <p className="text-xs text-slate-400 mt-2">Recommended size: 256x256px (PNG or SVG)</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Company Name</label>
                    <input type="text" defaultValue="Solar AI Inc." className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Support Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input type="email" defaultValue="support@solar-ai.com" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" />
                    </div>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Office Address</label>
                    <input type="text" defaultValue="123 Innovation Drive, Austin, TX 78701" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" />
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-800/30 flex justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
                <button className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                  Cancel
                </button>
                <button onClick={() => alert('Company profile settings saved successfully!')} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-lg shadow-blue-500/25 transition-all">
                  <Save className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </div>
          )}

          {activeTab === "team" && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white">Team Members</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage who has access to your portal.</p>
                </div>
                <button onClick={() => setIsInviteModalOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-lg shadow-blue-500/25 transition-all">
                  <Plus className="w-4 h-4" /> Invite User
                </button>
              </div>
              
              <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {[
                  { name: "John Doe", email: "john@solar-ai.com", role: "Admin", status: "Active" },
                  { name: "Jane Smith", email: "jane@solar-ai.com", role: "Sales Rep", status: "Active" },
                  { name: "Mike Johnson", email: "mike@solar-ai.com", role: "Installer", status: "Pending" },
                ].map((member, i) => (
                  <div key={i} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold text-sm">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-white text-sm">{member.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium rounded-full">
                        {member.role}
                      </span>
                      {member.status === "Active" ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-amber-500" />
                      )}
                      <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Billing & Plans */}
          {activeTab === "billing" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-purple-500/10 blur-3xl rounded-full" />
                <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-center gap-6">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-3 border border-emerald-100 dark:border-emerald-800/50">
                      <Sparkles className="w-3.5 h-3.5" /> Current Plan
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">
                      {isMounted && activeSubscription?.planName ? activeSubscription.planName : "1st Month Free Pass"}
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                      {isMounted && activeSubscription?.planId === "enterprise-2999" 
                        ? "Enterprise scale with SLA guarantees. Next cycle on Dec 1, 2026."
                        : isMounted && activeSubscription?.planId === "starter-999"
                        ? "Full accessories, DISCOM net metering & CRM. Next cycle on Dec 1, 2026."
                        : "Zero commitment, full equipment access. 1st month 100% free pass."}
                    </p>
                  </div>
                  <div className="flex flex-col md:items-end">
                    <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                      {isMounted && activeSubscription?.price ? activeSubscription.price : "₹0"}
                      <span className="text-base text-slate-500 font-medium">
                        {isMounted && activeSubscription?.planId === "trial-free" ? "/1st mo" : "/mo"}
                      </span>
                    </p>
                    <Link href="/business/settings/subscription">
                      <button className="mt-3 px-6 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-500/25 transition-all">
                        Manage Subscription
                      </button>
                    </Link>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-8 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-slate-400" /> Payment Methods
                </h3>
                <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-8 bg-white dark:bg-slate-700 rounded shadow-sm border border-slate-200 dark:border-slate-600 flex items-center justify-center font-black italic text-blue-800 dark:text-blue-400 text-xs">
                      VISA
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">Visa ending in 4242</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Expires 12/28</p>
                    </div>
                  </div>
                  <button onClick={() => setIsPaymentModalOpen(true)} className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700">Edit</button>
                </div>
                <button onClick={() => setIsPaymentModalOpen(true)} className="mt-4 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Payment Method
                </button>
              </div>
            </motion.div>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="mb-8">
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Notification Preferences</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Control how you and your team receive alerts.</p>
                </div>

                <div className="space-y-6">
                  {[
                    { title: "New Lead Alerts", desc: "Notify when a new customer submits a quote request.", email: true, push: true },
                    { title: "Project Milestones", desc: "Alerts for when a project moves to a new stage (e.g. Design -> Installation).", email: true, push: false },
                    { title: "Field Team Updates", desc: "Live location check-ins and job completion pings.", email: false, push: true },
                    { title: "Billing & Invoices", desc: "Payment receipts and upcoming renewal reminders.", email: true, push: false },
                  ].map((notif, i) => (
                    <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{notif.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{notif.desc}</p>
                      </div>
                      <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" defaultChecked={notif.email} className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600" />
                          <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Email</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" defaultChecked={notif.push} className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600" />
                          <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Push</span>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button onClick={() => alert('Notification preferences saved successfully!')} className="px-6 py-2.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-500/25 transition-all">
                    Save Preferences
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Security */}
          {activeTab === "security" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-sm">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-6">Security Settings</h2>
                
                <div className="mb-8">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Change Password</h3>
                  <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-md">
                    <input 
                      required
                      type="password" 
                      placeholder="Current Password" 
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm" 
                    />
                    <input 
                      required
                      type="password" 
                      placeholder="New Password" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm" 
                    />
                    <button 
                      type="submit"
                      disabled={isUpdatingPassword}
                      className="flex items-center justify-center min-w-[160px] gap-2 px-6 py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold hover:bg-slate-800 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isUpdatingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
                    </button>
                  </form>
                </div>

                <div className="pt-8 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        Two-Factor Authentication (2FA)
                        <span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 text-[10px] uppercase tracking-wider font-black px-2 py-0.5 rounded-full">Recommended</span>
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 max-w-xl">
                        Add an extra layer of security to your account. We will require an SMS code or authenticator app code when you sign in.
                      </p>
                    </div>
                    <button onClick={() => alert('Starting 2FA setup process...')} className="px-5 py-2 rounded-full border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold hover:border-[#1C64F2] hover:text-[#1C64F2] transition-colors">
                      Enable 2FA
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-white dark:bg-slate-900 p-8 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Active Sessions</h3>
                <div className="space-y-4">
                  {[
                    { device: "MacBook Pro - Chrome", ip: "192.168.1.104", time: "Active now", current: true },
                    { device: "iPhone 13 - Safari", ip: "10.0.0.45", time: "Last active 2 hours ago", current: false },
                  ].map((session, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                          {session.device}
                          {session.current && <span className="w-2 h-2 rounded-full bg-emerald-500"></span>}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{session.ip} • {session.time}</p>
                      </div>
                      {!session.current && (
                        <button onClick={() => alert('Session revoked and logged out remotely.')} className="text-xs font-bold text-red-500 hover:text-red-600">Revoke</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

        </motion.div>
      </div>

      <AnimatePresence>
        {isInviteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsInviteModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Invite Team Member</h3>
                <button onClick={() => setIsInviteModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleInvite} className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                  <input required type="email" placeholder="colleague@solar-ai.com" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Assign Role</label>
                  <select required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white appearance-none cursor-pointer">
                    <option value="admin">Administrator (Full Access)</option>
                    <option value="sales">Sales Rep (Leads & Quotes)</option>
                    <option value="installer">Installer (Field Tasks Only)</option>
                  </select>
                </div>
                
                <div className="pt-4 flex items-center justify-end gap-3">
                  <button type="button" onClick={() => setIsInviteModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    Cancel
                  </button>
                  <button disabled={isSubmitting} type="submit" className="flex items-center justify-center min-w-[120px] gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-medium shadow-lg shadow-blue-500/25 transition-all">
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Invite'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isPaymentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsPaymentModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" /> Payment Method
                </h3>
                <button onClick={() => setIsPaymentModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handlePaymentSubmit} className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Cardholder Name</label>
                  <input required type="text" placeholder="John Doe" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Card Number</label>
                  <input required type="text" placeholder="0000 0000 0000 0000" maxLength={19} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white font-mono" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Expiry (MM/YY)</label>
                    <input required type="text" placeholder="MM/YY" maxLength={5} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">CVC</label>
                    <input required type="text" placeholder="123" maxLength={4} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" />
                  </div>
                </div>
                
                <div className="pt-4 flex items-center justify-end gap-3">
                  <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    Cancel
                  </button>
                  <button disabled={isSubmitting} type="submit" className="flex items-center justify-center min-w-[120px] gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-medium shadow-lg shadow-blue-500/25 transition-all">
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Card'}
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
