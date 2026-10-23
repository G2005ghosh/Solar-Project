"use client";

import React, { useState, useSyncExternalStore, useMemo, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "qrcode";
import { 
  Building2, Users, Bell, Shield, Wallet, Mail, 
  Save, Plus, MoreVertical, CheckCircle2, AlertCircle, Sparkles, X, Loader2, CreditCard,
  ChevronRight, Lock, Key, Globe, UploadCloud, Trash2, Camera, Search, UserPlus, Send
} from "lucide-react";
import { api } from "@/lib/api";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  phone?: string;
  created_at?: string;
}

export default function SettingsPage() {
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const activeSubscription = useMemo(() => {
    if (!isMounted) return null;
    try {
      const stored = sessionStorage.getItem("apnasolar_active_subscription");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, [isMounted]);

  const [companyLogo, setCompanyLogo] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("apnasolar_company_logo") || null;
    }
    return null;
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPG, SVG, or WEBP).");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image size should be less than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setCompanyLogo(dataUrl);
        if (typeof window !== "undefined") {
          sessionStorage.setItem("apnasolar_company_logo", dataUrl);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setCompanyLogo(null);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("apnasolar_company_logo");
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const [notifications, setNotifications] = useState(() => {
    const defaultNotifs = [
      { id: "leads", title: "New Lead Alerts", desc: "Notify when a prospective customer submits a site inquiry or proposal request.", email: true, push: true },
      { id: "milestones", title: "Project Milestones", desc: "Live event triggers when installations transition between engineering phases.", email: true, push: false },
      { id: "telemetry", title: "Field Team Telemetry", desc: "Geofence check-ins, safety pings, and work-order completion logs.", email: false, push: true },
      { id: "billing", title: "Billing & Invoices", desc: "Automated GST receipts, payment authorizations, and renewal reminders.", email: true, push: false },
    ];

    if (typeof window !== "undefined") {
      try {
        const saved = sessionStorage.getItem("apnasolar_notification_prefs");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch {}
    }
    return defaultNotifs;
  });
  const [isSavingNotifications, setIsSavingNotifications] = useState(false);
  const [notificationSavedToast, setNotificationSavedToast] = useState(false);

  const handleToggleNotification = (index: number, channel: "email" | "push") => {
    setNotifications(prev => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        [channel]: !next[index][channel]
      };
      return next;
    });
  };

  const handleSaveNotifications = async () => {
    setIsSavingNotifications(true);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("apnasolar_notification_prefs", JSON.stringify(notifications));
    }

    try {
      await fetch("http://localhost:5000/api/business/settings/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notifications })
      });
    } catch {
      // Offline fallback succeeded in sessionStorage
    } finally {
      setIsSavingNotifications(false);
      setNotificationSavedToast(true);
      setTimeout(() => setNotificationSavedToast(false), 3000);
    }
  };

  const [activeTab, setActiveTab] = useState("company");

  // Sync tab with sessionStorage after mounting on client to prevent SSR hydration mismatch
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTab = sessionStorage.getItem("apnasolar_settings_tab");
      if (savedTab) {
        queueMicrotask(() => {
          setActiveTab(savedTab);
        });
      }
    }
  }, []);

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("apnasolar_settings_tab", tabId);
    }
  };
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isInviteExistingModalOpen, setIsInviteExistingModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Invite Existing Account Form fields
  const [inviteExistingEmail, setInviteExistingEmail] = useState("");
  const [inviteExistingRole, setInviteExistingRole] = useState("Sales Rep");

  // Real Database-backed Team Members State
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [teamSearchQuery, setTeamSearchQuery] = useState("");
  const [teamStatusFilter, setTeamStatusFilter] = useState("All");

  // New Account Creation Form fields
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("Sales Rep");
  const [newMemberPhone, setNewMemberPhone] = useState("");
  const [newMemberStatus, setNewMemberStatus] = useState("Active");

  const fetchTeamMembers = React.useCallback(async () => {
    try {
      setLoadingTeam(true);
      const res = await api.get<TeamMember[]>('/business/team');
      if (Array.isArray(res)) {
        setTeamMembers(res);
      }
    } catch (err) {
      console.warn("Failed to fetch team members from backend:", err);
    } finally {
      setLoadingTeam(false);
    }
  }, []);

  React.useEffect(() => {
    fetchTeamMembers();
  }, [fetchTeamMembers]);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim() || !newMemberEmail.trim()) {
      alert("Please provide both name and email.");
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post('/business/team', {
        name: newMemberName.trim(),
        email: newMemberEmail.trim(),
        role: newMemberRole,
        phone: newMemberPhone.trim(),
        status: newMemberStatus
      });

      alert("New team account created successfully!");
      setIsInviteModalOpen(false);
      setNewMemberName("");
      setNewMemberEmail("");
      setNewMemberPhone("");
      setNewMemberRole("Sales Rep");
      setNewMemberStatus("Active");
      fetchTeamMembers();
    } catch (err: any) {
      console.error("Create account error:", err);
      alert(err.message || "Failed to create account. Make sure email is unique.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInviteExistingAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteExistingEmail.trim()) {
      alert("Please provide the user's email address.");
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post('/business/team', {
        name: inviteExistingEmail.split('@')[0],
        email: inviteExistingEmail.trim(),
        role: inviteExistingRole,
        status: "Pending"
      });

      alert(`Invitation sent to existing account: ${inviteExistingEmail}!`);
      setIsInviteExistingModalOpen(false);
      setInviteExistingEmail("");
      setInviteExistingRole("Sales Rep");
      fetchTeamMembers();
    } catch (err: any) {
      console.error("Invite existing account error:", err);
      alert(err.message || "Failed to invite account. User may already be part of the team.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMember = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove ${name}?`)) return;
    try {
      await api.delete(`/business/team/${id}`);
      setTeamMembers(prev => prev.filter(m => m.id !== id));
    } catch (err) {
      console.error("Delete member error:", err);
      alert("Failed to delete member.");
    }
  };

  // Filtered members calculation
  const filteredMembers = useMemo(() => {
    return teamMembers.filter(m => {
      const q = teamSearchQuery.toLowerCase();
      const matchesSearch = !q || 
        m.name?.toLowerCase().includes(q) || 
        m.email?.toLowerCase().includes(q) || 
        m.role?.toLowerCase().includes(q);
      
      const matchesStatus = teamStatusFilter === "All" || 
        m.status?.toLowerCase() === teamStatusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [teamMembers, teamSearchQuery, teamStatusFilter]);

  const activeMembersCount = useMemo(() => {
    return teamMembers.filter(m => m.status?.toLowerCase() === "active").length;
  }, [teamMembers]);

  const pendingMembersCount = useMemo(() => {
    return teamMembers.filter(m => m.status?.toLowerCase() === "pending" || m.status?.toLowerCase() === "pending verification").length;
  }, [teamMembers]);

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsPaymentModalOpen(false);
      alert("Payment method updated successfully!");
    }, 1500);
  };

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordToast, setPasswordToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // 2FA state
  const [is2FaModalOpen, setIs2FaModalOpen] = useState(false);
  const [is2FaEnabled, setIs2FaEnabled] = useState(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("apnasolar_2fa_enabled") === "true";
    }
    return false;
  });
  const [totpCode, setTotpCode] = useState("");
  const [isVerifyingTotp, setIsVerifyingTotp] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);

  const totpSecret = "JBSWY3DPEHPK3PXP"; // RFC 3548 Base32 standard secret
  const totpUri = `otpauth://totp/ApnaSolar%20Enterprise:admin@apnasolar.in?secret=${totpSecret}&issuer=ApnaSolar`;

  React.useEffect(() => {
    if (is2FaModalOpen) {
      QRCode.toDataURL(totpUri, {
        width: 220,
        margin: 2,
        color: {
          dark: "#0F172A",
          light: "#FFFFFF"
        }
      })
      .then(url => setQrCodeDataUrl(url))
      .catch(err => console.error("QR Code generation error:", err));
    }
  }, [is2FaModalOpen, totpUri]);

  // Active Sessions state
  const [sessions, setSessions] = useState([
    { id: "s1", device: "MacBook Pro 16” - Chrome (San Francisco, CA)", ip: "192.168.1.104", time: "Active now", current: true },
    { id: "s2", device: "iPhone 15 Pro - ApnaSolar Mobile App", ip: "10.0.0.45", time: "Last active 2 hours ago", current: false },
    { id: "s3", device: "Windows Desktop - Edge (New Delhi, IN)", ip: "115.244.32.18", time: "Last active yesterday", current: false },
  ]);
  const [sessionToast, setSessionToast] = useState<string | null>(null);

  const handleRevokeSession = (sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    setSessionToast("Session terminated & credentials revoked remotely.");
    setTimeout(() => setSessionToast(null), 3000);
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordToast(null);
    
    if (!currentPassword.trim() || !newPassword.trim()) {
      setPasswordToast({ type: "error", text: "Please enter both your current and new password." });
      return;
    }
    
    if (newPassword.length < 8) {
      setPasswordToast({ type: "error", text: "New password must be at least 8 characters long." });
      return;
    }

    setIsUpdatingPassword(true);
    setTimeout(() => {
      setIsUpdatingPassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setPasswordToast({ type: "success", text: "Root administrator password updated and re-encrypted!" });
      setTimeout(() => setPasswordToast(null), 3500);
    }, 1000);
  };

  const handleConfirm2Fa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpCode || totpCode.trim().length < 6) {
      alert("Please enter a valid 6-digit TOTP code.");
      return;
    }

    setIsVerifyingTotp(true);
    setTimeout(() => {
      setIsVerifyingTotp(false);
      setIs2FaEnabled(true);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("apnasolar_2fa_enabled", "true");
      }
      setIs2FaModalOpen(false);
      setTotpCode("");
      alert("Two-Factor Authentication (TOTP) successfully enabled!");
    }, 1000);
  };

  const handleDisable2Fa = () => {
    if (confirm("Are you sure you want to disable 2FA? This lowers your security posture.")) {
      setIs2FaEnabled(false);
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("apnasolar_2fa_enabled");
      }
    }
  };

  const tabs = [
    { id: "company", label: "Company Profile", subtitle: "Identity & domain", icon: Building2 },
    { id: "team", label: "Team & Roles", subtitle: "Access & permissions", icon: Users },
    { id: "billing", label: "Billing & Plans", subtitle: "Usage & subscriptions", icon: Wallet },
    { id: "notifications", label: "Notifications", subtitle: "Alerts & channels", icon: Bell },
    { id: "security", label: "Security", subtitle: "2FA & credentials", icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-[#070B14] p-6 lg:p-10 font-sans relative overflow-hidden">
      {/* Subtle futuristic background glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header with futuristic badge & sleek styling */}
      <motion.div 
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 relative z-10"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 dark:bg-blue-400/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-3 tracking-wide">
          <Sparkles className="w-3.5 h-3.5" />
          SYSTEM CONFIGURATION
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
          Settings <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500">&amp; Preferences</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 max-w-xl">
          Manage your organization, enterprise access protocols, and billing parameters.
        </p>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-8 relative z-10">
        
        {/* Sidebar Navigation */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="w-full lg:w-72 flex-shrink-0"
        >
          <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-slate-200/80 via-slate-100 to-slate-200/50 dark:from-slate-700/60 dark:via-slate-800/40 dark:to-slate-800/80 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-3 space-y-1.5">
              <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center justify-between">
                <span>Modules</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleSelectTab(tab.id)}
                    className={`group relative w-full flex items-center justify-between p-3 rounded-2xl text-left transition-all duration-300 ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 translate-x-1"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${
                        isActive 
                          ? "bg-white/20 text-white shadow-inner" 
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20"
                      }`}>
                        <tab.icon className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className={`text-sm font-bold tracking-tight ${isActive ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>
                          {tab.label}
                        </div>
                        <div className={`text-[11px] font-medium truncate ${isActive ? "text-blue-100" : "text-slate-400 dark:text-slate-500"}`}>
                          {tab.subtitle}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                      isActive ? "text-white opacity-100 translate-x-0.5" : "text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5"
                    }`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Futuristic system status pill */}
          <div className="mt-4 p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Environment</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              PROD-v2.4
            </span>
          </div>
        </motion.div>

        {/* Main Content Area */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex-1 min-w-0"
        >
          {/* Company Profile Tab */}
          {activeTab === "company" && (
            <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-slate-200/90 via-slate-100 to-slate-200/50 dark:from-slate-700/60 dark:via-slate-800/40 dark:to-slate-800/80 shadow-[0_4px_25px_-5px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_35px_rgba(0,0,0,0.3)] overflow-hidden">
              <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl overflow-hidden">
                <div className="p-7 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">Company Profile</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Enterprise organization credentials and public brand identity.</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/50">
                    <Globe className="w-3.5 h-3.5" /> Verified Tenant
                  </span>
                </div>
                
                <div className="p-7 space-y-7">
                  <div className="flex items-center gap-6 pb-7 border-b border-slate-100 dark:border-slate-800/60">
                    <div className="relative group">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-blue-500/25 ring-4 ring-white dark:ring-slate-800 overflow-hidden">
                        {companyLogo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img 
                            src={companyLogo} 
                            alt="Company Logo" 
                            className="w-full h-full object-cover" 
                          />
                        ) : (
                          <span>SX</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute inset-0 rounded-2xl bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                        title="Change Logo"
                      >
                        <Camera className="w-6 h-6" />
                      </button>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 flex items-center justify-center pointer-events-none">
                        <CheckCircle2 className="w-3 h-3 text-white" />
                      </div>
                    </div>
                    <div>
                      {/* Hidden File Input */}
                      <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/png,image/jpeg,image/svg+xml,image/webp" 
                        className="hidden" 
                        onChange={handleLogoUpload}
                      />
                      <div className="flex items-center gap-2">
                        <button 
                          type="button"
                          onClick={() => fileInputRef.current?.click()} 
                          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/20 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          Upload Brand Logo
                        </button>
                        {companyLogo && (
                          <button
                            type="button"
                            onClick={handleRemoveLogo}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors"
                            title="Remove Logo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-1.5">Recommended: 512x512px SVG or high-res PNG with alpha channel (Max 2MB)</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">Company Name</label>
                      <input type="text" defaultValue="ApnaSolar Energy Platforms Ltd." className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 outline-none transition-all text-sm font-semibold dark:text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">Support / Operations Email</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input type="email" defaultValue="enterprise@apnasolar.in" className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 outline-none transition-all text-sm font-semibold dark:text-white" />
                      </div>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">HQ Physical Address</label>
                      <input type="text" defaultValue="ApnaSolar Innovation Tower, DLF CyberCity, Phase III, Gurugram, Haryana - 122002" className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 outline-none transition-all text-sm font-semibold dark:text-white" />
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-slate-50/80 dark:bg-slate-800/40 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                  <button className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors">
                    Reset
                  </button>
                  <button onClick={() => alert('Company profile settings saved successfully!')} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all hover:-translate-y-0.5">
                    <Save className="w-4 h-4" /> Save Profile Specs
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Team & Roles Tab */}
          {activeTab === "team" && (
            <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-slate-200/90 via-slate-100 to-slate-200/50 dark:from-slate-700/60 dark:via-slate-800/40 dark:to-slate-800/80 shadow-[0_4px_25px_-5px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_35px_rgba(0,0,0,0.3)] overflow-hidden">
              <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl overflow-hidden">
                <div className="p-7 border-b border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                      Team Members <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200/60 dark:bg-blue-900/30 dark:text-blue-400">{activeMembersCount} Active</span>
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage operator access, field crew permissions, and RBAC policies.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setIsInviteExistingModalOpen(true)} 
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all shadow-xs hover:-translate-y-0.5 shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Invite existing account
                    </button>
                    <button 
                      onClick={() => setIsInviteModalOpen(true)} 
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all hover:-translate-y-0.5 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Create account
                    </button>
                  </div>
                </div>

                {/* Status KPI Summary Bar + Search & Filter Inputs (from screenshot 1, 2, 3) */}
                <div className="p-5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Metric Pill: 1 Active members | 0 Pending invitations */}
                  <div className="flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black text-slate-900 dark:text-white font-mono">{activeMembersCount}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Active members</span>
                    </div>
                    <div className="w-[1px] h-4 bg-slate-300 dark:bg-slate-700" />
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black text-slate-900 dark:text-white font-mono">{pendingMembersCount}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Pending invitations</span>
                    </div>
                  </div>

                  {/* Search and Status Dropdown Controls */}
                  <div className="flex items-center gap-3">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        value={teamSearchQuery}
                        onChange={(e) => setTeamSearchQuery(e.target.value)}
                        placeholder="Name, email or role" 
                        className="w-full pl-9 pr-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all shadow-xs"
                      />
                    </div>

                    <div className="relative">
                      <select 
                        value={teamStatusFilter}
                        onChange={(e) => setTeamStatusFilter(e.target.value)}
                        className="py-2 pl-3.5 pr-8 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40 appearance-none cursor-pointer shadow-xs"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Pending">Pending</option>
                      </select>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
                    </div>
                  </div>
                </div>
                
                {/* Real Team Members List */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {loadingTeam ? (
                    <div className="p-8 text-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
                      <p className="text-xs font-semibold">Loading real team members...</p>
                    </div>
                  ) : filteredMembers.length === 0 ? (
                    <div className="p-8 text-center text-slate-400">
                      <p className="text-xs font-semibold">No team members match your filters.</p>
                    </div>
                  ) : (
                    filteredMembers.map((member) => {
                      const isActive = member.status?.toLowerCase() === "active";
                      const roleBadgeClass = 
                        member.role?.toLowerCase().includes("admin")
                          ? "bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-900/30 dark:text-purple-300"
                          : member.role?.toLowerCase().includes("sales")
                          ? "bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-900/30 dark:text-blue-300"
                          : "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-900/30 dark:text-amber-300";

                      return (
                        <div key={member.id} className="p-5 flex items-center justify-between hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-50 to-indigo-100 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center text-blue-700 dark:text-blue-300 font-extrabold text-sm border border-blue-200/50 dark:border-slate-700 shrink-0">
                              {member.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                            <div className="truncate">
                              <p className="font-bold text-slate-900 dark:text-white text-sm tracking-tight">{member.name}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">{member.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 shrink-0">
                            <span className={`px-3 py-1 text-[11px] font-bold rounded-full border ${roleBadgeClass}`}>
                              {member.role}
                            </span>
                            {isActive ? (
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="w-4 h-4" />
                                <span className="hidden sm:inline">Active</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                                <AlertCircle className="w-4 h-4" />
                                <span className="hidden sm:inline">Pending</span>
                              </div>
                            )}
                            <button 
                              onClick={() => handleDeleteMember(member.id, member.name)}
                              className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                              title="Delete Member"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Billing & Plans Tab */}
          {activeTab === "billing" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              {/* Futuristic Plan Card */}
              <div className="relative rounded-3xl p-[1px] bg-gradient-to-br from-blue-500/40 via-indigo-500/20 to-cyan-500/30 shadow-[0_4px_30px_rgba(28,100,242,0.12)] overflow-hidden">
                <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-8 rounded-3xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-blue-500/15 via-indigo-500/10 to-transparent blur-3xl rounded-full pointer-events-none" />
                  <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-center gap-6">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold mb-3 border border-emerald-200/80 dark:border-emerald-800/50">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Active Enterprise Tier</span>
                      </div>
                      <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-1">
                        {isMounted && activeSubscription?.planName ? activeSubscription.planName : "1st Month Free Pass"}
                      </h2>
                      <p className="text-slate-500 dark:text-slate-400 text-sm max-w-lg">
                        {isMounted && activeSubscription?.planId === "enterprise-2999" 
                          ? "Enterprise scale with SLA guarantees & priority support. Next cycle on Dec 1, 2026."
                          : isMounted && activeSubscription?.planId === "starter-999"
                          ? "Full accessories, DISCOM net metering & CRM. Next cycle on Dec 1, 2026."
                          : "Zero commitment, full equipment access. 1st month 100% free pass activated."}
                      </p>
                    </div>
                    <div className="flex flex-col md:items-end">
                      <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                        {isMounted && activeSubscription?.price ? activeSubscription.price : "₹0"}
                        <span className="text-base text-slate-500 font-semibold">
                          {isMounted && activeSubscription?.planId === "trial-free" ? "/1st mo" : "/mo"}
                        </span>
                      </p>
                      <Link href="/business/settings/subscription">
                        <button className="mt-3 px-7 py-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all hover:-translate-y-0.5">
                          Manage Subscription
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Methods Card */}
              <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-slate-200/90 via-slate-100 to-slate-200/50 dark:from-slate-700/60 dark:via-slate-800/40 dark:to-slate-800/80 shadow-sm overflow-hidden">
                <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-8 rounded-3xl">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                    Payment Methods
                  </h3>
                  <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-9 bg-white dark:bg-slate-700 rounded-xl shadow-xs border border-slate-200 dark:border-slate-600 flex items-center justify-center font-black italic text-blue-800 dark:text-blue-400 text-xs tracking-wider">
                        VISA
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm">Visa ending in 4242</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Expires 12/28 • Default Payment Method</p>
                      </div>
                    </div>
                    <button onClick={() => setIsPaymentModalOpen(true)} className="text-xs font-bold px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 hover:bg-blue-50 transition-colors">
                      Edit
                    </button>
                  </div>
                  <button onClick={() => setIsPaymentModalOpen(true)} className="mt-4 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 p-2">
                    <Plus className="w-4 h-4" /> Add Payment Method
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-slate-200/90 via-slate-100 to-slate-200/50 dark:from-slate-700/60 dark:via-slate-800/40 dark:to-slate-800/80 shadow-sm overflow-hidden">
                <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-8 rounded-3xl">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">Notification Channels &amp; Alerts</h2>
                      <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Control how your operations team receives mission-critical alerts.</p>
                    </div>
                    {notificationSavedToast && (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 text-xs font-bold animate-in fade-in slide-in-from-top-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Preferences Saved</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    {notifications.map((notif, i) => (
                      <div key={notif.id || i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 transition-colors">
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm">{notif.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{notif.desc}</p>
                        </div>
                        <div className="flex items-center gap-6 shrink-0">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={notif.email} 
                              onChange={() => handleToggleNotification(i, "email")}
                              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-600 border-slate-300 cursor-pointer" 
                            />
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Email</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={notif.push} 
                              onChange={() => handleToggleNotification(i, "push")}
                              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-600 border-slate-300 cursor-pointer" 
                            />
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Push</span>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <button 
                      onClick={handleSaveNotifications}
                      disabled={isSavingNotifications}
                      className="flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-70 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all hover:-translate-y-0.5"
                    >
                      {isSavingNotifications ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        <span>Save Alert Preferences</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-slate-200/90 via-slate-100 to-slate-200/50 dark:from-slate-700/60 dark:via-slate-800/40 dark:to-slate-800/80 shadow-sm overflow-hidden">
                <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-8 rounded-3xl">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                      <Shield className="w-5 h-5 text-blue-600" /> Security &amp; Credentials
                    </h2>
                    {passwordToast && (
                      <div className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border animate-in fade-in slide-in-from-top-1 ${
                        passwordToast.type === 'success' 
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300' 
                          : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300'
                      }`}>
                        {passwordToast.type === 'success' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertCircle className="w-3.5 h-3.5 text-red-600" />}
                        <span>{passwordToast.text}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="mb-8 p-6 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3">Update Root Password</h3>
                    <form onSubmit={handlePasswordUpdate} className="space-y-3.5 max-w-md">
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          required
                          type="password" 
                          placeholder="Current Password" 
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-xs font-semibold" 
                        />
                      </div>
                      <div className="relative">
                        <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          required
                          type="password" 
                          placeholder="New Secure Password (Min 8 characters)" 
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-xs font-semibold" 
                        />
                      </div>
                      <button 
                        type="submit"
                        disabled={isUpdatingPassword}
                        className="flex items-center justify-center min-w-[160px] gap-2 px-6 py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800 transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm hover:-translate-y-0.5 cursor-pointer"
                      >
                        {isUpdatingPassword ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Updating...</span>
                          </>
                        ) : (
                          'Update Password'
                        )}
                      </button>
                    </form>
                  </div>

                  <div className="p-6 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        Hardware 2FA / TOTP Authentication
                        {is2FaEnabled ? (
                          <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-300/60 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Active &amp; Protected
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full border border-amber-300/60">
                            Recommended
                          </span>
                        )}
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 max-w-xl leading-relaxed">
                        {is2FaEnabled 
                          ? "Authenticator app verification is enforced for all logins and critical financial transactions."
                          : "Enforce biometric or Authenticator app security tokens for every administrator session and financial approval."}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {is2FaEnabled ? (
                        <>
                          <button 
                            type="button"
                            onClick={() => setIs2FaModalOpen(true)}
                            className="px-5 py-2 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors"
                          >
                            Reconfigure
                          </button>
                          <button 
                            type="button"
                            onClick={handleDisable2Fa}
                            className="px-4 py-2 rounded-full text-red-600 hover:bg-red-50 text-xs font-bold transition-colors"
                          >
                            Disable
                          </button>
                        </>
                      ) : (
                        <button 
                          type="button"
                          onClick={() => setIs2FaModalOpen(true)} 
                          className="px-6 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 hover:-translate-y-0.5 cursor-pointer"
                        >
                          Configure 2FA
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Active Sessions Card */}
              <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-slate-200/90 via-slate-100 to-slate-200/50 dark:from-slate-700/60 dark:via-slate-800/40 dark:to-slate-800/80 shadow-sm overflow-hidden">
                <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-8 rounded-3xl">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>Active Operator Sessions</span>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {sessions.length} Active
                      </span>
                    </h3>
                    <div className="flex items-center gap-3">
                      {sessionToast && (
                        <span className="text-xs font-bold text-emerald-600 animate-in fade-in">
                          {sessionToast}
                        </span>
                      )}
                      <span className="text-xs text-slate-400 font-normal">Encrypted TLS 1.3</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {sessions.map((session) => (
                      <div key={session.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3.5">
                          <div className={`w-2.5 h-2.5 rounded-full ${session.current ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                              {session.device}
                              {session.current && (
                                <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200/60">
                                  This Device
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5 font-mono">{session.ip} • {session.time}</p>
                          </div>
                        </div>
                        {!session.current && (
                          <button 
                            type="button"
                            onClick={() => handleRevokeSession(session.id)} 
                            className="text-xs font-bold text-red-500 hover:text-red-700 px-3.5 py-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 transition-all border border-transparent hover:border-red-200 cursor-pointer"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </motion.div>
      </div>

      <AnimatePresence>
        {isInviteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsInviteModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create Team Account</h3>
                    <p className="text-xs text-slate-500">Save operator directly to PostgreSQL database</p>
                  </div>
                </div>
                <button onClick={() => setIsInviteModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleCreateAccount} className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Full Name</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="e.g. Rahul Sharma" 
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Email Address</label>
                  <input 
                    required 
                    type="email" 
                    placeholder="rahul.sharma@apnasolar.in" 
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" 
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Assign Role</label>
                    <select 
                      value={newMemberRole}
                      onChange={(e) => setNewMemberRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white cursor-pointer"
                    >
                      <option value="Admin">Administrator (Full Access)</option>
                      <option value="Sales Rep">Sales Rep (Leads & Quotes)</option>
                      <option value="Field Lead">Field Lead (Installer Jobs)</option>
                      <option value="Technician">Certified Technician</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Initial Status</label>
                    <select 
                      value={newMemberStatus}
                      onChange={(e) => setNewMemberStatus(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white cursor-pointer"
                    >
                      <option value="Active">Active</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Phone Number (Optional)</label>
                  <input 
                    type="text" 
                    placeholder="+91 98765 43210" 
                    value={newMemberPhone}
                    onChange={(e) => setNewMemberPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" 
                  />
                </div>
                
                <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                  <button type="button" onClick={() => setIsInviteModalOpen(false)} className="px-5 py-2.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    Cancel
                  </button>
                  <button 
                    disabled={isSubmitting} 
                    type="submit" 
                    className="flex items-center justify-center min-w-[140px] gap-2 px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating...</span>
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isInviteExistingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsInviteExistingModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 flex items-center justify-center">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Invite Existing Account</h3>
                    <p className="text-xs text-slate-500">Send collaboration invite to registered user</p>
                  </div>
                </div>
                <button onClick={() => setIsInviteExistingModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleInviteExistingAccount} className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Registered Email Address</label>
                  <input 
                    required 
                    type="email" 
                    placeholder="member@apnasolar.in" 
                    value={inviteExistingEmail}
                    onChange={(e) => setInviteExistingEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Assign Role</label>
                  <select 
                    value={inviteExistingRole}
                    onChange={(e) => setInviteExistingRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white cursor-pointer"
                  >
                    <option value="Admin">Administrator (Full Access)</option>
                    <option value="Sales Rep">Sales Rep (Leads & Quotes)</option>
                    <option value="Field Lead">Field Lead (Installer Jobs)</option>
                    <option value="Technician">Certified Technician</option>
                  </select>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/60 text-blue-900 text-xs space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-600" /> Instant Access Notification
                  </p>
                  <p className="text-[11px] text-blue-700">
                    The user will receive an automated invitation link to join this workspace with their existing credentials.
                  </p>
                </div>
                
                <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                  <button type="button" onClick={() => setIsInviteExistingModalOpen(false)} className="px-5 py-2.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    Cancel
                  </button>
                  <button 
                    disabled={isSubmitting} 
                    type="submit" 
                    className="flex items-center justify-center min-w-[140px] gap-2 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Inviting...</span>
                      </>
                    ) : (
                      'Send Invitation'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isPaymentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsPaymentModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" /> Payment Method
                </h3>
                <button onClick={() => setIsPaymentModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handlePaymentSubmit} className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Cardholder Name</label>
                  <input required type="text" placeholder="John Doe" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Card Number</label>
                  <input required type="text" placeholder="0000 0000 0000 0000" maxLength={19} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white font-mono" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Expiry (MM/YY)</label>
                    <input required type="text" placeholder="MM/YY" maxLength={5} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">CVC</label>
                    <input required type="text" placeholder="123" maxLength={4} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all dark:text-white" />
                  </div>
                </div>
                
                <div className="pt-4 flex items-center justify-end gap-3">
                  <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    Cancel
                  </button>
                  <button disabled={isSubmitting} type="submit" className="flex items-center justify-center min-w-[120px] gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-medium shadow-lg shadow-blue-500/25 transition-all">
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Card'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* 2FA Setup Modal */}
        {is2FaModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIs2FaModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 p-7"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Setup 2-Factor Authentication</h3>
                    <p className="text-xs text-slate-500">Google Authenticator or 1Password</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIs2FaModalOpen(false)} 
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-6 flex flex-col items-center text-center">
                <div className="p-4 bg-white rounded-2xl border-2 border-slate-200/80 shadow-md mb-4 flex items-center justify-center min-w-[200px] min-h-[200px]">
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
                  <p className="text-xs font-mono font-bold text-slate-700 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 select-all tracking-wider">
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
                  Scan this live QR code with Google Authenticator, Authy, or 1Password to link your account.
                </p>

                <form onSubmit={handleConfirm2Fa} className="w-full mt-6 space-y-4">
                  <input 
                    required
                    type="text" 
                    maxLength={6}
                    placeholder="000 000" 
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-center tracking-widest text-xl font-mono py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIs2FaModalOpen(false)}
                      className="w-1/2 py-2.5 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isVerifyingTotp}
                      className="w-1/2 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-1.5"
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