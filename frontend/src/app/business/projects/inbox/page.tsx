"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Bell, MessageSquare, AlertCircle, Check, Search, Filter } from "lucide-react";
import Link from "next/link";

const NOTIFICATIONS = [
  { id: 1, type: "alert", title: "Permit Rejected: Smith Residence", desc: "City of Austin requires updated structural drawings before approval.", time: "10 mins ago", read: false },
  { id: 2, type: "message", title: "Message from Alice L.", desc: "Site survey for Johnson Farm is complete. Photos are uploaded.", time: "2 hours ago", read: false },
  { id: 3, type: "update", title: "Installation Completed", desc: "Davis Villa installation marked as complete. Pending final inspection.", time: "Yesterday", read: true },
  { id: 4, type: "alert", title: "Material Shortage", desc: "Inverters for TechCorp HQ delayed by 3 days.", time: "2 days ago", read: true },
];

export default function ProjectInboxPage() {
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [searchQuery, setSearchQuery] = useState("");

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const filteredNotifs = notifications.filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.desc.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/business/projects" className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors shadow-sm">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Project Inbox</h1>
                {unreadCount > 0 && (
                  <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold shadow-sm">
                    {unreadCount} New
                  </span>
                )}
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1">Manage all updates, alerts, and messages across your active projects.</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 py-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search notifications..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <Filter className="w-4 h-4" /> Filter
            </button>
            <button 
              onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
              className="flex-1 sm:flex-none px-4 py-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold text-sm hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors"
            >
              Mark all read
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="bg-white dark:bg-slate-900 rounded-[32px] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          {filteredNotifs.length === 0 ? (
            <div className="p-12 text-center text-slate-500 dark:text-slate-400">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">You're all caught up!</h3>
              <p className="text-sm">No new notifications matching your search.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredNotifs.map((notif, i) => (
                <motion.div 
                  key={notif.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`p-6 flex items-start gap-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${!notif.read ? 'bg-blue-50/30 dark:bg-blue-500/5' : ''}`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                    notif.type === 'alert' ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' :
                    notif.type === 'message' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400' :
                    'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'
                  }`}>
                    {notif.type === 'alert' && <AlertCircle className="w-6 h-6" />}
                    {notif.type === 'message' && <MessageSquare className="w-6 h-6" />}
                    {notif.type === 'update' && <Bell className="w-6 h-6" />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-4 mb-1">
                      <h4 className={`font-bold text-base truncate ${notif.read ? 'text-slate-700 dark:text-slate-300' : 'text-slate-900 dark:text-white'}`}>
                        {notif.title}
                      </h4>
                      <span className="text-xs font-medium text-slate-500 whitespace-nowrap">{notif.time}</span>
                    </div>
                    <p className={`text-sm ${notif.read ? 'text-slate-500' : 'text-slate-700 dark:text-slate-300 font-medium'}`}>
                      {notif.desc}
                    </p>
                  </div>

                  {!notif.read && (
                    <button 
                      onClick={() => markAsRead(notif.id)}
                      className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-colors shrink-0 tooltip-trigger"
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}