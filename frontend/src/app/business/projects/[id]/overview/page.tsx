"use client";

import React, { use, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Users, MapPin, Zap, FileText, Upload, Loader2 } from "lucide-react";

export default function OverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;

  const [project, setProject] = useState({
    id: projectId,
    name: "Loading...",
    type: "...",
    address: "...",
    size: "...",
    status: "...",
    progress: 0,
    dueDate: "Oct 25, 2026"
  });

  React.useEffect(() => {
    Promise.resolve().then(() => {
      const saved = sessionStorage.getItem("apnasolar_projects");
      if (saved) {
        const allProjects = JSON.parse(saved);
        const found = allProjects.find((p: { id: string }) => p.id === projectId);
        if (found) {
          setProject({
            ...found,
            dueDate: "Oct 25, 2026"
          });
        }
      }
    });
  }, [projectId]);

  const tasks = [
    { id: 1, text: "Site Survey Completed", done: true },
    { id: 2, text: "Permits Approved", done: true },
    { id: 3, text: "Panel Mounting", done: true },
    { id: 4, text: "Inverter Setup", done: false },
    { id: 5, text: "Grid Interconnection", done: false },
  ];

  // State for Overview documents
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [docs, setDocs] = useState([
    { id: 1, name: "Signed_Contract.pdf", color: "text-red-500" },
    { id: 2, name: "Site_Survey_Images.zip", color: "text-blue-500" }
  ]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setDocs([...docs, {
        id: Date.now(),
        name: file.name,
        color: "text-emerald-500"
      }]);
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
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
              {docs.map(doc => (
                <div key={doc.id} className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                  <div className="flex items-center gap-3">
                    <FileText className={`w-5 h-5 ${doc.color}`} />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[200px]">{doc.name}</span>
                  </div>
                </div>
              ))}
              
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
              <button 
                onClick={handleUploadClick}
                disabled={isUploading}
                className="w-full mt-2 py-3 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-500 hover:text-blue-600 hover:border-blue-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</> : <><Upload className="w-4 h-4" /> Upload File</>}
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
  );
}