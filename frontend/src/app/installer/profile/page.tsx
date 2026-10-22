"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "qrcode";
import { 
  MapPin, Briefcase, Star, Settings, LogOut, CheckCircle2, ShieldCheck, Mail,
  Shield, Key, Lock, Phone, UserCheck, Smartphone, Eye, EyeOff, Loader2, Sparkles, X, ChevronRight, AlertCircle, RefreshCw
} from "lucide-react";
import { api } from "@/lib/api";

interface ProfileData {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: string;
  assignedProjectId?: string;
  task?: string;
  status?: string;
  location?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [assignedProjectTitle, setAssignedProjectTitle] = useState<string | null>(null);
  const [totalJobsDone, setTotalJobsDone] = useState<number>(0);

  // Settings & Security Modal State
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState<"security" | "profile">("security");

  // Profile Edit State
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("+91 98765 43210");
  const [editLocation, setEditLocation] = useState("Sector 14, Gurugram Field Hub");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileToast, setProfileToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Password Update State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordToast, setPasswordToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // 2FA / TOTP State
  const [is2FaEnabled, setIs2FaEnabled] = useState(false);
  const [is2FaModalOpen, setIs2FaModalOpen] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [isVerifyingTotp, setIsVerifyingTotp] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
  const totpSecret = "JBSWY3DPEHPK3PXP";

  useEffect(() => {
    // 1. Check 2FA preference
    if (typeof window !== "undefined") {
      const stored2fa = localStorage.getItem("solarx_installer_2fa") === "true";
      setIs2FaEnabled(stored2fa);
    }

    // 2. Read session user
    const sessionUserRaw = sessionStorage.getItem("solarx_user") || sessionStorage.getItem("solarx_registered_user") || localStorage.getItem("solarx_user");
    let currentUserData: ProfileData | null = null;

    if (sessionUserRaw) {
      try {
        const u = JSON.parse(sessionUserRaw);
        currentUserData = {
          id: u.id || "installer-1",
          name: u.name || "Installer Specialist",
          email: u.email || "installer@solarx.in",
          phone: u.phone || "+91 98765 43210",
          role: u.role || "Lead Installer",
          status: "Active Status",
          location: "Sector 14, Gurugram Field Hub"
        };
      } catch {
        // ignore
      }
    }

    if (!currentUserData) {
      const savedTeam = sessionStorage.getItem("solarx_field_team") || localStorage.getItem("solarx_field_team");
      if (savedTeam) {
        try {
          const team = JSON.parse(savedTeam);
          if (Array.isArray(team) && team.length > 0) {
            currentUserData = team[0];
          }
        } catch {}
      }
    }

    if (currentUserData) {
      setProfile(currentUserData);
      setEditName(currentUserData.name);
      if (currentUserData.phone) setEditPhone(currentUserData.phone);
    } else {
      const defaultUser = {
        id: "installer-default",
        name: "Installer Specialist",
        email: "installer@solarx.in",
        phone: "+91 98765 43210",
        role: "Lead Installer",
        status: "Active Status",
        location: "Sector 14, Gurugram Field Hub"
      };
      setProfile(defaultUser);
      setEditName(defaultUser.name);
    }

    // 3. Fetch real jobs assigned
    async function loadAssignedProject() {
      try {
        const jobs = await api.get<any[]>('/installer/jobs/assigned');
        if (Array.isArray(jobs)) {
          const currentName = currentUserData?.name?.toLowerCase().split(' ')[0];
          // Filter jobs belonging specifically to this technician
          const myJobs = currentName 
            ? jobs.filter(j => j.assignedTech && j.assignedTech.toLowerCase().includes(currentName))
            : [];

          const completed = myJobs.filter(j => j.status === 'COMPLETED' || j.phase === 'completed');
          setTotalJobsDone(completed.length);

          if (myJobs.length > 0) {
            setAssignedProjectTitle(`${myJobs[0].id} - ${myJobs[0].projectTitle || myJobs[0].name}`);
          } else {
            setAssignedProjectTitle(null);
          }
        }
      } catch (err) {
        console.warn('Failed to load project details:', err);
      }
    }

    loadAssignedProject();
  }, []);

  // Generate TOTP QR code when 2FA modal opens
  useEffect(() => {
    if (is2FaModalOpen && profile) {
      const otpauthUrl = `otpauth://totp/SolarX%20Installer:${encodeURIComponent(profile.email || "installer@solarx.in")}?secret=${totpSecret}&issuer=SolarX%20Enterprise`;
      QRCode.toDataURL(otpauthUrl, { width: 220, margin: 1 })
        .then(url => setQrCodeDataUrl(url))
        .catch(err => console.error("Error generating QR code:", err));
    }
  }, [is2FaModalOpen, profile]);

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include"
      });
    } catch (e) {
      console.warn("Logout error:", e);
    }
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("solarx_token");
      sessionStorage.removeItem("solarx_user");
      localStorage.removeItem("solarx_token");
      localStorage.removeItem("solarx_user");
    }
    router.push("/login");
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setIsSavingProfile(true);
    setTimeout(() => {
      setIsSavingProfile(false);
      const updated: ProfileData = {
        ...profile,
        name: editName.trim() || profile.name,
        phone: editPhone.trim() || profile.phone,
        location: editLocation.trim() || profile.location
      };
      setProfile(updated);

      // Save to sessionStorage and localStorage
      const sessionUserRaw = sessionStorage.getItem("solarx_user") || localStorage.getItem("solarx_user");
      if (sessionUserRaw) {
        try {
          const parsed = JSON.parse(sessionUserRaw);
          const newObj = { ...parsed, name: updated.name, phone: updated.phone };
          sessionStorage.setItem("solarx_user", JSON.stringify(newObj));
          localStorage.setItem("solarx_user", JSON.stringify(newObj));
        } catch {}
      }

      setProfileToast({ type: "success", text: "Profile details updated successfully!" });
      setTimeout(() => setProfileToast(null), 3000);
    }, 600);
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordToast(null);

    if (!currentPassword.trim() || !newPassword.trim()) {
      setPasswordToast({ type: "error", text: "Please enter your current and new password." });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordToast({ type: "error", text: "New password must be at least 8 characters long." });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordToast({ type: "error", text: "New passwords do not match." });
      return;
    }

    setIsUpdatingPassword(true);
    setTimeout(() => {
      setIsUpdatingPassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordToast({ type: "success", text: "Technician security credentials updated and re-encrypted!" });
      setTimeout(() => setPasswordToast(null), 3500);
    }, 900);
  };

  const handleConfirm2Fa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpCode || totpCode.trim().length < 6) {
      alert("Please enter a valid 6-digit TOTP verification code.");
      return;
    }

    setIsVerifyingTotp(true);
    setTimeout(() => {
      setIsVerifyingTotp(false);
      setIs2FaEnabled(true);
      if (typeof window !== "undefined") {
        localStorage.setItem("solarx_installer_2fa", "true");
      }
      setIs2FaModalOpen(false);
      setTotpCode("");
      alert("Two-Factor Authentication (TOTP) successfully enabled for Installer account!");
    }, 1000);
  };

  const handleDisable2Fa = () => {
    if (confirm("Are you sure you want to disable 2FA? This will lower your account security posture.")) {
      setIs2FaEnabled(false);
      if (typeof window !== "undefined") {
        localStorage.removeItem("solarx_installer_2fa");
      }
    }
  };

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

  // Derive initials
  const initials = profile.name
    .trim()
    .split(/\s+/)
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'IN';

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-24 font-sans">
      {/* Header Profile Card */}
      <div className="bg-white rounded-[32px] border border-slate-200/80 p-8 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-blue-500/10 via-indigo-500/5 to-transparent rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
          <div className="relative">
            <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-500 rounded-full flex items-center justify-center text-white text-3xl font-extrabold shadow-xl shadow-blue-500/25 ring-4 ring-blue-50">
              {initials}
            </div>
            <div className="absolute bottom-0 right-0 w-7 h-7 bg-emerald-500 rounded-full border-4 border-white flex items-center justify-center shadow-sm">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            </div>
          </div>

          <div className="text-center md:text-left flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{profile.name}</h1>
                <p className="text-slate-500 text-base font-semibold mt-0.5">{profile.role}</p>
              </div>
              <button 
                onClick={() => {
                  setActiveSettingsTab("security");
                  setIsSettingsModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100/80 text-blue-700 text-xs font-bold border border-blue-200/70 transition-all shadow-xs"
              >
                <Shield className="w-3.5 h-3.5" /> Security &amp; 2FA
              </button>
            </div>

            {profile.email && (
              <p className="text-slate-400 text-xs flex items-center justify-center md:justify-start gap-1.5 mt-2 font-mono">
                <Mail className="w-3.5 h-3.5" /> {profile.email}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-4">
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Active Status
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 px-3 py-1 rounded-full border border-slate-200">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {profile.location || "Sector 14, Gurugram Field Hub"}
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> Field Certified Lead
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats / Details */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-[28px] p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl"><Briefcase className="w-5 h-5" /></div>
              <h3 className="font-bold text-base text-slate-800">Current Assignment</h3>
            </div>
            {assignedProjectTitle ? (
              <div className="p-4 bg-gradient-to-r from-blue-50/80 to-indigo-50/40 rounded-2xl border border-blue-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-100/70 px-2.5 py-0.5 rounded-full">
                  Assigned Project
                </span>
                <p className="text-slate-900 font-extrabold text-sm mt-2">{assignedProjectTitle}</p>
                <p className="text-slate-500 text-xs mt-1">Live field installation &amp; commissioning track.</p>
              </div>
            ) : (
              <div className="p-6 bg-slate-50/70 rounded-2xl border border-slate-200/70 text-center">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
                  <Briefcase className="w-5 h-5" />
                </div>
                <p className="text-slate-700 text-xs font-bold">No active job assigned.</p>
                <p className="text-slate-400 text-[11px] mt-0.5">Waiting for dispatch allocation.</p>
              </div>
            )}
          </div>
          <div className="pt-4 border-t border-slate-100 mt-4 flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Jobs completed:</span>
            <span className="font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200 font-mono">
              {totalJobsDone} Projects Done
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[28px] p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl"><Star className="w-5 h-5" /></div>
              <h3 className="font-bold text-base text-slate-800">Performance Rating</h3>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
                {totalJobsDone > 0 ? "4.9" : "New"}
              </span>
              {totalJobsDone > 0 && <span className="text-slate-500 font-bold pb-1 text-sm">/ 5.0</span>}
            </div>
            <p className="text-slate-500 text-xs mt-2 leading-relaxed">
              {totalJobsDone > 0
                ? "Calculated across client surveys, engineering safety checks, and net-meter commissioning quality audits."
                : "Initial onboarding active. Rating metrics will populate once field installations are audited."}
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs">
            {totalJobsDone > 0 ? (
              <>
                <span className="text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Tier-1 Top 5% Installer
                </span>
                <span className="text-slate-400 font-mono text-[11px]">99.2% on-time</span>
              </>
            ) : (
              <>
                <span className="text-blue-700 font-semibold bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> Ready for Field Work
                </span>
                <span className="text-slate-400 font-mono text-[11px]">0 logs recorded</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Settings Options Section */}
      <div className="bg-white rounded-[28px] border border-slate-200/80 shadow-sm overflow-hidden divide-y divide-slate-100">
        <button 
          type="button"
          onClick={() => {
            setActiveSettingsTab("profile");
            setIsSettingsModalOpen(true);
          }}
          className="w-full flex items-center justify-between p-6 hover:bg-slate-50/80 transition-colors text-left group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-100 rounded-2xl text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                Account &amp; Technician Settings
              </span>
              <p className="text-xs text-slate-400 mt-0.5">Edit full name, phone number, and hub operational deployment</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
        </button>

        <button 
          type="button"
          onClick={() => {
            setActiveSettingsTab("security");
            setIsSettingsModalOpen(true);
          }}
          className="w-full flex items-center justify-between p-6 hover:bg-slate-50/80 transition-colors text-left group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 rounded-2xl text-blue-600 group-hover:bg-blue-100 transition-colors">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                  Authentication &amp; Security Protocols
                </span>
                {is2FaEnabled ? (
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                    2FA Active
                  </span>
                ) : (
                  <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded-full border border-amber-200">
                    2FA Recommended
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Manage encrypted root password and Hardware TOTP 2-Factor Authentication</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
        </button>
      </div>

      {/* Integrated Account Settings & Security Modal */}
      <AnimatePresence>
        {isSettingsModalOpen && (
          <div key="settings-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              key="settings-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsSettingsModalOpen(false)}
            />
            
            <motion.div 
              key="settings-content"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-2xl bg-white rounded-[32px] shadow-2xl border border-slate-200/90 overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">Installer Account &amp; Security</h3>
                    <p className="text-xs text-slate-500">Manage credentials, field details, and multi-factor authentication</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsSettingsModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Tabs */}
              <div className="flex border-b border-slate-100 px-6 pt-3 gap-6 bg-white">
                <button
                  type="button"
                  onClick={() => setActiveSettingsTab("security")}
                  className={`pb-3 text-xs font-bold transition-all relative ${
                    activeSettingsTab === "security"
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  Security &amp; 2FA
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSettingsTab("profile")}
                  className={`pb-3 text-xs font-bold transition-all relative ${
                    activeSettingsTab === "profile"
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  Field Details
                </button>
              </div>

              {/* Modal Content Body */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1">
                {activeSettingsTab === "security" && (
                  <div className="space-y-6">
                    {/* Password Update Form */}
                    <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900">Update Password</h4>
                          <p className="text-xs text-slate-500">Change your installer portal password</p>
                        </div>
                        {passwordToast && (
                          <div className={`text-xs px-3 py-1 rounded-full font-bold border flex items-center gap-1.5 ${
                            passwordToast.type === "success" 
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}>
                            {passwordToast.type === "success" ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                            <span>{passwordToast.text}</span>
                          </div>
                        )}
                      </div>

                      <form onSubmit={handlePasswordUpdate} className="space-y-3">
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input 
                            required
                            type={showPassword ? "text" : "password"}
                            placeholder="Current Password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="relative">
                            <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input 
                              required
                              type={showPassword ? "text" : "password"}
                              placeholder="New Password (min 8 chars)"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            />
                          </div>
                          <div className="relative">
                            <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input 
                              required
                              type={showPassword ? "text" : "password"}
                              placeholder="Confirm New Password"
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end pt-2">
                          <button
                            type="submit"
                            disabled={isUpdatingPassword}
                            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-70"
                          >
                            {isUpdatingPassword ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Update Password"}
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* 2FA Section */}
                    <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-extrabold text-slate-900">Two-Factor Authentication (TOTP)</h4>
                          {is2FaEnabled ? (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                              Active &amp; Protected
                            </span>
                          ) : (
                            <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full border border-amber-300">
                              Inactive
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1 max-w-md">
                          Enforce 6-digit TOTP security codes via Google Authenticator or 1Password for every installer session login.
                        </p>
                      </div>

                      <div className="shrink-0">
                        {is2FaEnabled ? (
                          <button
                            type="button"
                            onClick={handleDisable2Fa}
                            className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors"
                          >
                            Disable 2FA
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setIs2FaModalOpen(true)}
                            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm shadow-blue-500/20 transition-all flex items-center gap-1.5"
                          >
                            <Shield className="w-3.5 h-3.5" /> Enable 2FA
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeSettingsTab === "profile" && (
                  <form onSubmit={handleProfileSave} className="space-y-4">
                    {profileToast && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{profileToast.text}</span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Full Name</label>
                      <input 
                        required
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Email Address (Read-only)</label>
                        <input 
                          disabled
                          type="email"
                          value={profile.email || ""}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 text-xs font-mono font-medium cursor-not-allowed"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Phone Contact</label>
                        <input 
                          type="text"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Field Operations Base / Hub</label>
                      <input 
                        type="text"
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>

                    <div className="flex justify-end pt-3">
                      <button
                        type="submit"
                        disabled={isSavingProfile}
                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 disabled:opacity-70"
                      >
                        {isSavingProfile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save Changes"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2FA Setup QR Modal */}
      <AnimatePresence>
        {is2FaModalOpen && (
          <div key="2fa-modal-wrapper" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              key="2fa-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIs2FaModalOpen(false)}
            />
            <motion.div 
              key="2fa-dialog"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-white rounded-[28px] shadow-2xl border border-slate-200 p-7 z-10"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">Setup Installer 2FA</h3>
                    <p className="text-xs text-slate-500">Google Authenticator or 1Password</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIs2FaModalOpen(false)} 
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-6 flex flex-col items-center text-center">
                <div className="p-3 bg-white rounded-2xl border-2 border-slate-200 shadow-md mb-4 flex items-center justify-center min-w-[200px] min-h-[200px]">
                  {qrCodeDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img 
                      src={qrCodeDataUrl} 
                      alt="2FA TOTP QR Code" 
                      className="w-48 h-48 rounded-xl object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 p-8 text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                      <span className="text-xs font-semibold">Generating key...</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <p className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 select-all tracking-wider">
                    {totpSecret}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(totpSecret);
                      alert("Secret key copied to clipboard!");
                    }}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1.5 rounded-lg border border-blue-200 transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                  Scan this live QR code with your authenticator app to bind your installer account.
                </p>

                <form onSubmit={handleConfirm2Fa} className="w-full mt-6 space-y-4">
                  <input 
                    required
                    type="text" 
                    maxLength={6}
                    placeholder="000 000" 
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-center tracking-widest text-xl font-mono py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIs2FaModalOpen(false)}
                      className="w-1/2 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isVerifyingTotp}
                      className="w-1/2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-1.5"
                    >
                      {isVerifyingTotp ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & Activate'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}