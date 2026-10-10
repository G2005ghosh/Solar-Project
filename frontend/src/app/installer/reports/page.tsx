/* eslint-disable @next/next/no-img-element */
"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { AlertCircle, Camera, UploadCloud, CheckCircle2, Sparkles } from "lucide-react";

export default function ReportsPage() {
  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1, transition: { type: "spring" as const } }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Compliance Reports</h1>
          <p className="text-slate-500 mt-2 text-lg">Securely upload field verification assets.</p>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-emerald-500 text-white px-5 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20"
        >
          <CheckCircle2 className="w-5 h-5" /> 1 of 4 Assets Verified
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Col: Uploads */}
        <motion.div variants={container} initial="hidden" animate="show" className="lg:col-span-2 space-y-6">
          <motion.div variants={item} className="bg-amber-50 border-l-4 border-amber-400 p-6 rounded-2xl shadow-sm flex items-start gap-4">
            <div className="p-2 bg-amber-100 rounded-full"><AlertCircle className="w-6 h-6 text-amber-600" /></div>
            <div>
              <h4 className="font-bold text-amber-900 text-lg">AHJ Audit Required</h4>
              <p className="text-amber-800/80 mt-1 font-medium">Local jurisdiction requires uncompressed, geocoded imagery of the main tie-in. Please ensure high visibility.</p>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Uploaded */}
            <motion.div variants={item} className="group relative aspect-[4/3] rounded-[24px] border border-emerald-200 bg-emerald-50 overflow-hidden cursor-pointer shadow-md">
              <img src="https://images.unsplash.com/photo-1592833159155-c62df1b65634?w=800&q=80" alt="Roof Mounts" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-4 right-4 bg-emerald-500 text-white p-1.5 rounded-full shadow-lg backdrop-blur-md border border-white/20">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-12">
                <span className="block text-white font-bold text-lg">1. Racking Torques</span>
                <span className="block text-emerald-300 font-medium text-sm">Verified • 2.4 MB</span>
              </div>
            </motion.div>

            {/* Pending Dropzone 1 */}
            <motion.div variants={item} className="group aspect-[4/3] rounded-[24px] border-2 border-dashed border-blue-300 bg-blue-50/30 hover:bg-blue-50 flex flex-col items-center justify-center text-blue-600 transition-all cursor-pointer shadow-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-blue-600/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              <div className="p-4 bg-white rounded-full shadow-md mb-4 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300">
                <Camera className="w-8 h-8 text-blue-600" />
              </div>
              <span className="font-extrabold text-lg">2. Inverter Plumb</span>
              <span className="text-sm font-semibold bg-blue-100 text-blue-700 px-3 py-1 rounded-full mt-3">Mandatory</span>
            </motion.div>
            
            {/* Pending Dropzone 2 */}
            <motion.div variants={item} className="group aspect-[4/3] rounded-[24px] border-2 border-dashed border-slate-300 bg-slate-50/50 hover:bg-slate-100 flex flex-col items-center justify-center text-slate-600 transition-all cursor-pointer shadow-sm">
              <div className="p-4 bg-white rounded-full shadow-sm mb-4 group-hover:scale-110 transition-all duration-300 border border-slate-100">
                <Camera className="w-8 h-8 text-slate-400 group-hover:text-slate-600" />
              </div>
              <span className="font-extrabold text-slate-700 text-lg">3. AC Disconnect</span>
              <span className="text-sm font-medium text-slate-400 mt-2">Awaiting capture</span>
            </motion.div>

            {/* Pending Dropzone 3 */}
            <motion.div variants={item} className="group aspect-[4/3] rounded-[24px] border-2 border-dashed border-slate-300 bg-slate-50/50 hover:bg-slate-100 flex flex-col items-center justify-center text-slate-600 transition-all cursor-pointer shadow-sm">
              <div className="p-4 bg-white rounded-full shadow-sm mb-4 group-hover:scale-110 transition-all duration-300 border border-slate-100">
                <Camera className="w-8 h-8 text-slate-400 group-hover:text-slate-600" />
              </div>
              <span className="font-extrabold text-slate-700 text-lg">4. Array Wide Angle</span>
              <span className="text-sm font-medium text-slate-400 mt-2">Awaiting capture</span>
            </motion.div>

          </div>
        </motion.div>

        {/* Right Col: Forms & Submit */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-xl overflow-hidden">
            <div className="bg-slate-900 p-6 flex justify-between items-center">
              <h3 className="text-white font-bold text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-400" /> Technical Notes
              </h3>
            </div>
            <div className="p-6 bg-slate-50">
              <textarea 
                className="w-full rounded-2xl border-slate-300 bg-white shadow-inner focus:border-blue-500 focus:ring-blue-500 text-sm p-5 h-48 resize-none transition-colors"
                placeholder="Log torque variances, wire run deviations, or customer requests here. This data syncs directly to the engineering team."
              />
            </div>
          </div>

          <div className="bg-white rounded-[24px] border border-slate-200 shadow-xl overflow-hidden relative group">
            <div className="p-8 text-center bg-slate-50">
              <div className="text-slate-400 font-bold tracking-widest text-xs uppercase mb-4">Digital Sign-off</div>
              <div className="w-full h-32 bg-white border-2 border-dashed border-slate-300 rounded-2xl flex items-center justify-center text-slate-300 mb-6 cursor-crosshair group-hover:border-blue-300 transition-colors">
                <span className="font-signature text-2xl opacity-50">Authorized Signature</span>
              </div>
              <Button className="w-full bg-slate-900 text-white rounded-xl shadow-lg shadow-slate-900/20 h-14 text-base font-extrabold gap-2 transition-all group-hover:bg-slate-800" disabled>
                <UploadCloud className="w-5 h-5" /> Push to Cloud
              </Button>
              <p className="text-xs font-semibold text-slate-400 mt-4 bg-slate-200/50 inline-block px-3 py-1 rounded-full">Requires 3 more assets</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
