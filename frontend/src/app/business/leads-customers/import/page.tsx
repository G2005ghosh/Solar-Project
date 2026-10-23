"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

export default function ImportLeadsPage() {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "mapping" | "importing" | "success">("idle");

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFile = (selectedFile: File) => {
    if (!selectedFile.name.endsWith(".csv") && !selectedFile.name.endsWith(".xlsx")) {
      alert("Please upload a .csv or .xlsx file");
      return;
    }
    setFile(selectedFile);
  };

  const startImport = () => {
    setStatus("mapping");
    setTimeout(() => {
      setStatus("importing");
      setTimeout(() => {
        setStatus("success");
      }, 2500);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        
        <div className="flex items-center gap-4">
          <Link href="/business/leads-customers/leads" className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Import Leads & Customers</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Upload your CRM data, spreadsheets, or PM workbooks.</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <AnimatePresence mode="wait">
            {status === "idle" && (
              <motion.div 
                key="idle"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Upload Zone */}
                <div 
                  className={`relative border-2 border-dashed rounded-[32px] p-12 text-center transition-colors ${
                    dragActive 
                      ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/10" 
                      : file 
                        ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10"
                        : "border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/50"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
                    }}
                  />
                  
                  <div className="flex flex-col items-center justify-center space-y-4">
                    {file ? (
                      <>
                        <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                          <FileText className="w-10 h-10" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{file.name}</h3>
                          <p className="text-slate-500 font-medium">{(file.size / 1024).toFixed(2)} KB • Ready to map columns</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                          <UploadCloud className="w-10 h-10" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Click or drag file to this area</h3>
                          <p className="text-slate-500 font-medium mt-1">Supports .CSV, .XLSX (Max 10MB)</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Instructions */}
                <div className="bg-amber-50 dark:bg-amber-900/10 rounded-2xl p-6 border border-amber-200/50 dark:border-amber-800/30 flex gap-4">
                  <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div>
                    <h4 className="font-bold text-amber-900 dark:text-amber-300">Formatting Requirements</h4>
                    <p className="text-amber-700 dark:text-amber-500/80 text-sm mt-1">
                      Ensure your spreadsheet has a header row. Required columns include &quot;Name&quot;, &quot;Phone&quot;, and &quot;City&quot;. For best results, use our standard <a href="#" className="underline font-semibold">import template</a>.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button 
                    disabled={!file}
                    onClick={startImport}
                    className="px-8 py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all disabled:opacity-50 shadow-lg shadow-blue-500/25"
                  >
                    Continue to Mapping &rarr;
                  </button>
                </div>
              </motion.div>
            )}

            {status === "mapping" && (
              <motion.div key="mapping" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-20 text-center space-y-6">
                <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto" />
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Mapping Columns...</h3>
                  <p className="text-slate-500 mt-2">Analyzing your spreadsheet structure to match our database fields.</p>
                </div>
              </motion.div>
            )}

            {status === "importing" && (
              <motion.div key="importing" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-20 text-center space-y-6">
                <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mx-auto" />
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Importing Leads...</h3>
                  <p className="text-slate-500 mt-2">Writing data securely into your ApnaSolar CRM.</p>
                </div>
              </motion.div>
            )}

            {status === "success" && (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-20 text-center space-y-6">
                <div className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-slate-900 dark:text-white">Import Complete!</h3>
                  <p className="text-slate-500 mt-2 text-lg">Successfully imported <span className="font-bold text-slate-900 dark:text-white">342</span> records into your pipeline.</p>
                </div>
                <div className="pt-8">
                  <Link href="/business/leads-customers/leads" className="inline-flex px-8 py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-lg shadow-blue-500/25">
                    View My Leads
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}