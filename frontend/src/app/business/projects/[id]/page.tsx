"use client";

import React, { use } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Users, Calendar, MapPin, Zap, AlertCircle, FileText, Upload, Settings } from "lucide-react";
import Link from "next/link";

export default function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;

  const project = {
    id: projectId,
    name: "Smith Residence",
    type: "Residential",
    address: "123 Sunny Lane, Austin, TX",
    size: "8.4 kW",
    status: "Installation",
    progress: 65,
    dueDate: "Oct 25, 2026"
  };

  const tasks = [
    { id: 1, text: "Site Survey Completed", done: true },
    { id: 2, text: "Permits Approved", done: true },
    { id: 3, text: "Panel Mounting", done: true },
    { id: 4, text: "Inverter Setup", done: false },
    { id: 5, text: "Grid Interconnection", done: false },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/business/projects" className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors shadow-sm">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{project.name}</h1>
                <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/20 text-xs font-bold uppercase tracking-wider shadow-sm">
                  {project.status}
                </span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1">Project ID: {project.id} • Due {project.dueDate}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold transition-all shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700">
              <Settings className="w-4 h-4" /> Manage
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Details */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Site Details</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Location</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{project.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">System Size</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{project.size}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Project Team</p>
                    <p className="font-semibold text-slate-900 dark:text-white">Alice L. & John S.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Important Documents</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-red-500" />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Signed_Contract.pdf</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-500" />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Site_Survey_Images.zip</span>
                  </div>
                </div>
                <button className="w-full mt-2 py-3 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-500 hover:text-blue-600 hover:border-blue-200 transition-colors flex items-center justify-center gap-2">
                  <Upload className="w-4 h-4" /> Upload File
                </button>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Progress & Checklists */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Installation Progress</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Overall milestone completion for this project.</p>
              
              <div className="mb-8">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-bold text-slate-700 dark:text-slate-300">{project.progress}% Complete</span>
                  <span className="text-sm font-medium text-slate-500">{project.status}</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-4 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${project.progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full"
                  />
                </div>
              </div>

              <h4 className="font-bold text-slate-900 dark:text-white mb-4">Milestone Checklist</h4>
              <div className="space-y-3">
                {tasks.map(task => (
                  <div key={task.id} className="flex items-center gap-3 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 ${task.done ? 'bg-blue-600 border-blue-600' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'}`}>
                      {task.done && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                    <span className={`font-medium ${task.done ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                      {task.text}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}