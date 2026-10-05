"use client";

import React, { useRef, useState } from "react";
import { FileText, Download, Upload, MoreVertical, FileSignature, FolderArchive, Loader2 } from "lucide-react";

export default function DocumentsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [docs, setDocs] = useState([
    { id: 1, name: "Installation_Contract_Signed.pdf", type: "Contract", date: "Oct 12, 2026", size: "2.4 MB", icon: FileSignature, color: "text-blue-500" },
    { id: 2, name: "HOA_Approval_Letter.pdf", type: "Permitting", date: "Oct 14, 2026", size: "1.1 MB", icon: FileText, color: "text-emerald-500" },
    { id: 3, name: "City_Permit_Application.pdf", type: "Permitting", date: "Oct 15, 2026", size: "3.2 MB", icon: FileText, color: "text-amber-500" },
    { id: 4, name: "Site_Survey_Photos.zip", type: "Media", date: "Oct 10, 2026", size: "45.0 MB", icon: FolderArchive, color: "text-purple-500" },
  ]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    // Simulate upload delay
    setTimeout(() => {
      setIsUploading(false);
      setDocs([{
        id: Date.now(),
        name: file.name,
        type: "Upload",
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        size: (file.size / (1024 * 1024)).toFixed(1) + " MB",
        icon: FileText,
        color: "text-blue-500"
      }, ...docs]);
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
      <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Project Documents</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage contracts, permits, and files for this installation.</p>
          </div>
          <div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            <button 
              onClick={handleUploadClick}
              disabled={isUploading}
              className="px-5 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold transition-colors hover:bg-blue-100 dark:hover:bg-blue-500/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isUploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</> : <><Upload className="w-4 h-4" /> Upload File</>}
            </button>
          </div>
        </div>

        <div className="overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="pb-4 font-semibold text-slate-500 text-sm px-4">File Name</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm">Category</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm">Date Added</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm">Size</th>
                <th className="pb-4 font-semibold text-slate-500 text-sm text-right px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((doc) => (
                <tr key={doc.id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                        <doc.icon className={`w-5 h-5 ${doc.color}`} />
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-xs">{doc.name}</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {doc.type}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-slate-500">{doc.date}</td>
                  <td className="py-4 text-sm text-slate-500">{doc.size}</td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors">
                        <Download className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
