"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { AlertCircle, Camera, UploadCloud, CheckCircle2, Loader2, Sparkles, XCircle } from "lucide-react";
import Link from "next/link";

interface StoredProject {
  id: string;
  name: string;
  notes?: string;
}

export default function ReportsPage() {
  const [project, setProject] = useState<StoredProject | null>(null);
  // Store the actual image URL instead of a boolean
  const [uploads, setUploads] = useState<Record<number, string | null>>({ 1: null, 2: null, 3: null, 4: null });
  const [uploading, setUploading] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [signed, setSigned] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pushed, setPushed] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeUploadId, setActiveUploadId] = useState<number | null>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      const savedTeam = localStorage.getItem("solarx_field_team");
      if (savedTeam) {
        const team = JSON.parse(savedTeam);
        const me = team[0];
        if (me?.assignedProjectId) {
          const savedProjects = localStorage.getItem("solarx_projects");
          if (savedProjects) {
            const projects = JSON.parse(savedProjects);
            const p = projects.find((p: any) => p.id === me.assignedProjectId);
            if (p) {
              setProject(p);
              setNotes(p.notes || "");
            }
          }
        }
      }
    });
  }, []);

  const triggerCamera = (id: number) => {
    if (uploads[id]) return; // Already uploaded
    setActiveUploadId(id);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeUploadId !== null) {
      const targetId = activeUploadId;
      setUploading(targetId);
      
      // Simulate slight processing delay for realism
      setTimeout(() => {
        const imageUrl = URL.createObjectURL(file);
        setUploads(prev => ({ ...prev, [targetId]: imageUrl }));
        setUploading(null);
        setActiveUploadId(null);
      }, 1200);
    } else {
      setActiveUploadId(null);
    }
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNotes(e.target.value);
  };

  const handlePushToCloud = () => {
    setSaving(true);
    setTimeout(() => {
      if (project) {
        // Save notes back to project
        const savedProjects = localStorage.getItem("solarx_projects");
        if (savedProjects) {
          const projects = JSON.parse(savedProjects);
          const updated = projects.map((p: any) => p.id === project.id ? { ...p, notes } : p);
          localStorage.setItem("solarx_projects", JSON.stringify(updated));
        }
      }
      setSaving(false);
      setPushed(true);
    }, 2000);
  };

  const verifiedCount = Object.values(uploads).filter(url => url !== null).length;
  const canSubmit = verifiedCount === 4 && signed;

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1, transition: { type: "spring" as const } }
  };

  if (!project) {
    return (
      <div className="space-y-8 max-w-4xl mx-auto pb-24 text-center mt-20">
        <XCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h1 className="text-3xl font-extrabold text-slate-900">No Active Deployment</h1>
        <p className="text-slate-500">You must be assigned to a project to submit compliance reports.</p>
        <Link href="/installer/schedule">
          <Button className="mt-8 bg-blue-600 hover:bg-blue-700 text-white rounded-xl">View Schedule</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-24">
      {/* Hidden file input for capturing images */}
      <input 
        type="file" 
        accept="image/*" 
        capture="environment" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Compliance Reports</h1>
          <p className="text-slate-500 mt-2 text-lg">Securely upload field verification assets for <span className="font-bold text-slate-700">{project.name}</span>.</p>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className={`${verifiedCount === 4 ? 'bg-emerald-500 shadow-emerald-500/20' : 'bg-slate-800 shadow-slate-900/20'} text-white px-5 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-lg transition-colors`}
        >
          <CheckCircle2 className="w-5 h-5" /> {verifiedCount} of 4 Assets Verified
        </motion.div>
      </div>

      {pushed ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-emerald-50 border-2 border-emerald-500 rounded-[32px] p-12 text-center shadow-xl">
           <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/30">
             <UploadCloud className="w-12 h-12 text-white" />
           </div>
           <h2 className="text-3xl font-black text-emerald-900 mb-2">Assets Pushed Successfully!</h2>
           <p className="text-emerald-700 text-lg font-medium mb-8">All compliance photos and notes have been synced to the engineering team.</p>
           <Link href="/installer/jobs">
             <Button className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl h-14 px-8 text-lg font-bold shadow-lg transition-transform hover:scale-105 active:scale-95">
               Return to Workspace
             </Button>
           </Link>
        </motion.div>
      ) : (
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
              
              {/* Asset 1 */}
              <motion.div variants={item} onClick={() => triggerCamera(1)} className={`group relative aspect-[4/3] rounded-[24px] overflow-hidden shadow-sm transition-all cursor-pointer ${uploads[1] ? 'border border-emerald-200 bg-emerald-50' : 'border-2 border-dashed border-blue-300 bg-blue-50/30 hover:bg-blue-50 flex flex-col items-center justify-center'}`}>
                {uploads[1] ? (
                  <>
                    <img src={uploads[1]!} alt="Racking" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-4 right-4 bg-emerald-500 text-white p-1.5 rounded-full shadow-lg backdrop-blur-md border border-white/20">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-12">
                      <span className="block text-white font-bold text-lg">1. Racking Torques</span>
                      <span className="block text-emerald-300 font-medium text-sm">Verified • Captured</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-4 bg-white rounded-full shadow-md mb-4 group-hover:scale-110 transition-all duration-300 text-blue-600">
                      {uploading === 1 ? <Loader2 className="w-8 h-8 animate-spin" /> : <Camera className="w-8 h-8" />}
                    </div>
                    <span className="font-extrabold text-blue-900 text-lg">1. Racking Torques</span>
                    <span className="text-sm font-semibold bg-blue-100 text-blue-700 px-3 py-1 rounded-full mt-3">Tap to Camera</span>
                  </>
                )}
              </motion.div>

              {/* Asset 2 */}
              <motion.div variants={item} onClick={() => triggerCamera(2)} className={`group relative aspect-[4/3] rounded-[24px] overflow-hidden shadow-sm transition-all cursor-pointer ${uploads[2] ? 'border border-emerald-200 bg-emerald-50' : 'border-2 border-dashed border-slate-300 bg-slate-50/50 hover:bg-slate-100 flex flex-col items-center justify-center'}`}>
                {uploads[2] ? (
                  <>
                    <img src={uploads[2]!} alt="Inverter" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-4 right-4 bg-emerald-500 text-white p-1.5 rounded-full shadow-lg backdrop-blur-md border border-white/20">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-12">
                      <span className="block text-white font-bold text-lg">2. Inverter Plumb</span>
                      <span className="block text-emerald-300 font-medium text-sm">Verified • Captured</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-4 bg-white rounded-full shadow-sm mb-4 group-hover:scale-110 transition-all duration-300 border border-slate-100 text-slate-400 group-hover:text-slate-600">
                      {uploading === 2 ? <Loader2 className="w-8 h-8 animate-spin" /> : <Camera className="w-8 h-8" />}
                    </div>
                    <span className="font-extrabold text-slate-700 text-lg">2. Inverter Plumb</span>
                    <span className="text-sm font-medium text-slate-400 mt-2">Tap to Camera</span>
                  </>
                )}
              </motion.div>
              
              {/* Asset 3 */}
              <motion.div variants={item} onClick={() => triggerCamera(3)} className={`group relative aspect-[4/3] rounded-[24px] overflow-hidden shadow-sm transition-all cursor-pointer ${uploads[3] ? 'border border-emerald-200 bg-emerald-50' : 'border-2 border-dashed border-slate-300 bg-slate-50/50 hover:bg-slate-100 flex flex-col items-center justify-center'}`}>
                {uploads[3] ? (
                  <>
                    <img src={uploads[3]!} alt="Disconnect" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-4 right-4 bg-emerald-500 text-white p-1.5 rounded-full shadow-lg backdrop-blur-md border border-white/20">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-12">
                      <span className="block text-white font-bold text-lg">3. AC Disconnect</span>
                      <span className="block text-emerald-300 font-medium text-sm">Verified • Captured</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-4 bg-white rounded-full shadow-sm mb-4 group-hover:scale-110 transition-all duration-300 border border-slate-100 text-slate-400 group-hover:text-slate-600">
                      {uploading === 3 ? <Loader2 className="w-8 h-8 animate-spin" /> : <Camera className="w-8 h-8" />}
                    </div>
                    <span className="font-extrabold text-slate-700 text-lg">3. AC Disconnect</span>
                    <span className="text-sm font-medium text-slate-400 mt-2">Tap to Camera</span>
                  </>
                )}
              </motion.div>

              {/* Asset 4 */}
              <motion.div variants={item} onClick={() => triggerCamera(4)} className={`group relative aspect-[4/3] rounded-[24px] overflow-hidden shadow-sm transition-all cursor-pointer ${uploads[4] ? 'border border-emerald-200 bg-emerald-50' : 'border-2 border-dashed border-slate-300 bg-slate-50/50 hover:bg-slate-100 flex flex-col items-center justify-center'}`}>
                {uploads[4] ? (
                  <>
                    <img src={uploads[4]!} alt="Array" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-4 right-4 bg-emerald-500 text-white p-1.5 rounded-full shadow-lg backdrop-blur-md border border-white/20">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-12">
                      <span className="block text-white font-bold text-lg">4. Array Wide Angle</span>
                      <span className="block text-emerald-300 font-medium text-sm">Verified • Captured</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-4 bg-white rounded-full shadow-sm mb-4 group-hover:scale-110 transition-all duration-300 border border-slate-100 text-slate-400 group-hover:text-slate-600">
                      {uploading === 4 ? <Loader2 className="w-8 h-8 animate-spin" /> : <Camera className="w-8 h-8" />}
                    </div>
                    <span className="font-extrabold text-slate-700 text-lg">4. Array Wide Angle</span>
                    <span className="text-sm font-medium text-slate-400 mt-2">Tap to Camera</span>
                  </>
                )}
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
                  value={notes}
                  onChange={handleNotesChange}
                  className="w-full rounded-2xl border border-slate-200 bg-white shadow-inner focus:border-blue-500 focus:ring-blue-500 text-sm p-5 h-48 resize-none transition-colors outline-none"
                  placeholder="Log torque variances, wire run deviations, or customer requests here. This data syncs directly to the engineering team."
                />
              </div>
            </div>

            <div className="bg-white rounded-[24px] border border-slate-200 shadow-xl overflow-hidden relative group">
              <div className="p-8 text-center bg-slate-50">
                <div className="text-slate-400 font-bold tracking-widest text-xs uppercase mb-4">Digital Sign-off</div>
                <div 
                  onClick={() => setSigned(!signed)}
                  className={`w-full h-32 border-2 rounded-2xl flex items-center justify-center mb-6 cursor-crosshair transition-all ${signed ? 'bg-blue-50 border-blue-400 text-blue-700 shadow-inner' : 'bg-white border-dashed border-slate-300 text-slate-300 hover:border-blue-300'}`}
                >
                  {signed ? (
                    <span className="font-signature text-3xl font-medium">Rajesh Kumar</span>
                  ) : (
                    <span className="font-signature text-2xl opacity-50">Click to Sign</span>
                  )}
                </div>
                
                <Button 
                  onClick={handlePushToCloud}
                  disabled={!canSubmit || saving}
                  className={`w-full rounded-xl h-14 text-base font-extrabold gap-2 transition-all ${canSubmit ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20' : 'bg-slate-200 text-slate-400'}`}
                >
                  {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />} 
                  {saving ? "Syncing..." : "Push to Cloud"}
                </Button>
                
                {!canSubmit && (
                  <p className="text-xs font-semibold text-slate-400 mt-4 bg-slate-200/50 inline-block px-3 py-1 rounded-full">
                    {4 - verifiedCount > 0 ? `Requires ${4 - verifiedCount} more assets` : "Signature required"}
                  </p>
                )}
                {canSubmit && !saving && (
                  <p className="text-xs font-semibold text-emerald-600 mt-4 bg-emerald-50 border border-emerald-100 inline-block px-3 py-1 rounded-full">
                    Ready to sync
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
