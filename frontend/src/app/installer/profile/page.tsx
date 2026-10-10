"use client";
import { useEffect, useState } from "react";
import { MapPin, Briefcase, Star, Settings, LogOut, CheckCircle2 } from "lucide-react";

interface StoredTechMember {
  id: string;
  name: string;
  role: string;
  assignedProjectId?: string;
  task?: string;
  status?: string;
  location?: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<StoredTechMember | null>(null);

  useEffect(() => {
    const savedTeam = localStorage.getItem("solarx_field_team");
    if (savedTeam) {
      const team = JSON.parse(savedTeam);
      if (team.length > 0) {
        setTimeout(() => setProfile(team[0]), 0);
      }
    }
  }, []);

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-24 h-24 bg-slate-200 rounded-full mb-4"></div>
          <div className="w-48 h-6 bg-slate-200 rounded-md"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-24">
      {/* Header Profile Card */}
      <div className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
          <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg ring-4 ring-blue-50">
            {profile.name.charAt(0)}
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-3xl font-extrabold text-slate-900">{profile.name}</h1>
            <p className="text-slate-500 text-lg font-medium">{profile.role}</p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4">
              <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-4 h-4" /> Active Status
              </span>
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-500">
                <MapPin className="w-4 h-4" /> {profile.location || "Field Deployed"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats / Details */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-[24px] p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl"><Briefcase className="w-5 h-5" /></div>
            <h3 className="font-bold text-lg text-slate-800">Current Assignment</h3>
          </div>
          {profile.assignedProjectId ? (
            <div>
              <p className="text-slate-900 font-bold">{profile.assignedProjectId}</p>
              <p className="text-slate-500 text-sm mt-1">{profile.task || "No specific task listed."}</p>
            </div>
          ) : (
            <p className="text-slate-500 italic">No active assignment.</p>
          )}
        </div>

        <div className="bg-white rounded-[24px] p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl"><Star className="w-5 h-5" /></div>
            <h3 className="font-bold text-lg text-slate-800">Performance Rating</h3>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-extrabold text-slate-900">4.9</span>
            <span className="text-slate-500 font-medium pb-1">/ 5.0</span>
          </div>
          <p className="text-slate-400 text-sm mt-2">Based on your last 24 installations.</p>
        </div>
      </div>

      {/* Settings Options */}
      <div className="bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden">
        <button className="w-full flex items-center justify-between p-6 hover:bg-slate-50 transition-colors border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-slate-100 rounded-lg text-slate-600"><Settings className="w-5 h-5" /></div>
            <span className="font-semibold text-slate-800">Account Settings</span>
          </div>
        </button>
        <button className="w-full flex items-center justify-between p-6 hover:bg-rose-50 transition-colors group">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-rose-100 rounded-lg text-rose-600"><LogOut className="w-5 h-5" /></div>
            <span className="font-semibold text-rose-600 group-hover:text-rose-700">Log Out</span>
          </div>
        </button>
      </div>
    </div>
  );
}
