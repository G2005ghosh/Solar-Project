"use client";

import React, { useRef, useState } from "react";
import { Camera, Sun, Info, CheckCircle2, Loader2, Image as ImageIcon } from "lucide-react";

export default function SurveyPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [photos, setPhotos] = useState([
    { id: 1, label: "South Roof View", icon: Sun },
    { id: 2, label: "Main Breaker Panel", icon: Info }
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
      setPhotos([...photos, { id: Date.now(), label: file.name, icon: ImageIcon }]);
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Site Survey Photos</h3>
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            <button 
              onClick={handleUploadClick}
              disabled={isUploading}
              className="flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
            >
              {isUploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</> : <><Camera className="w-4 h-4" /> Add Photos</>}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {photos.map(photo => (
              <div key={photo.id} className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer group">
                <photo.icon className="w-8 h-8 mb-2 opacity-50 group-hover:text-blue-500 group-hover:opacity-100 transition-colors" />
                <span className="text-sm font-semibold truncate max-w-[80%] px-2 text-center">{photo.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 lg:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Survey Notes</h3>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold mb-1">
                <CheckCircle2 className="w-4 h-4" /> Roof Condition
              </div>
              <p className="text-sm text-emerald-600/80 dark:text-emerald-300/80">Excellent. Asphalt shingles &lt; 5 years old. No soft spots detected.</p>
            </div>
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-bold mb-1">
                <Info className="w-4 h-4" /> Electrical Panel
              </div>
              <p className="text-sm text-blue-600/80 dark:text-blue-300/80">200A Main Service. Requires a 40A backfeed breaker. Enough physical space available.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
