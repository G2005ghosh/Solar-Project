"use client";
import { useState, useEffect, Suspense, useSyncExternalStore, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import AuthSuccess3D from "@/components/auth/AuthSuccess3D";
import { API_BASE, apiAuthFeedback, apiErrorMessage, persistAuthSession } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Sun, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  X,
  User, 
  ShieldCheck, 
  HardHat, 
  LucideIcon,
  Sparkles,
  Eye,
  EyeOff,
  Lock,
  Key
} from "lucide-react";

interface LoginRoleOption {
  id: string;
  title: string;
  subtitle: string;
  iconBg: string;
  badgeBg: string;
  badgeText: string;
  arrowColor: string;
  glowColor: string;
  route: string;
  icon: LucideIcon;
  avatarUrl: string;
  previewTag?: string;
}

const LOGIN_ROLES: LoginRoleOption[] = [
  {
    id: "Citizen",
    title: "Citizen / Customer",
    subtitle: "Rooftop Solar Owner",
    iconBg: "from-amber-50 to-orange-100",
    badgeBg: "bg-amber-100/80 text-amber-950",
    badgeText: "text-amber-900",
    arrowColor: "text-amber-500",
    glowColor: "group-hover:border-amber-300 group-hover:shadow-amber-100",
    route: "/portal",
    icon: User,
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop"
  },
  {
    id: "Installer",
    title: "Field Installer",
    subtitle: "Technicians & Site Crew",
    iconBg: "from-emerald-50 to-teal-100",
    badgeBg: "bg-emerald-100/80 text-emerald-950",
    badgeText: "text-emerald-900",
    arrowColor: "text-emerald-500",
    glowColor: "group-hover:border-emerald-300 group-hover:shadow-emerald-100",
    route: "/installer",
    icon: HardHat,
    avatarUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=400&auto=format&fit=crop"
  },
  {
    id: "Admin",
    title: "Administrator",
    subtitle: "Operations & Governance Hub",
    iconBg: "from-blue-50 to-indigo-100",
    badgeBg: "bg-blue-100/80 text-blue-950",
    badgeText: "text-blue-900",
    arrowColor: "text-blue-500",
    glowColor: "group-hover:border-blue-300 group-hover:shadow-blue-100",
    route: "/business/dashboard",
    icon: ShieldCheck,
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop"
  }
];

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL query parameters (deterministic across both SSR and Client)
  const paramRole = searchParams.get("role");
  const paramEmail = searchParams.get("email");
  const paramName = searchParams.get("name");
  const isRegisteredParam = searchParams.get("registered") === "true";

  // Derive initial values purely from query parameters (never differing between server and client)
  const queryRole = (() => {
    const raw = paramRole === "Customer" ? "Citizen" : paramRole;
    if (raw && LOGIN_ROLES.some(r => r.id.toLowerCase() === raw.toLowerCase())) {
      return LOGIN_ROLES.find(r => r.id.toLowerCase() === raw.toLowerCase())!.id;
    }
    return "Citizen";
  })();

  const queryLockedRole = (() => {
    const raw = paramRole === "Customer" ? "Citizen" : paramRole;
    if (raw && LOGIN_ROLES.some(r => r.id.toLowerCase() === raw.toLowerCase())) {
      return LOGIN_ROLES.find(r => r.id.toLowerCase() === raw.toLowerCase())!.id;
    }
    return null;
  })();

  const queryNotice = (() => {
    if (isRegisteredParam && queryLockedRole) {
      const matched = LOGIN_ROLES.find(r => r.id === queryLockedRole);
      return `Registration successful! Please sign in through the ${matched?.title || queryLockedRole} portal.`;
    }
    return null;
  })();

  const [step, setStep] = useState(1);
  const [role, setRole] = useState(queryRole);
  const [email, setEmail] = useState(paramEmail || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState<"otp" | "password">(isRegisteredParam ? "password" : "otp");
  const [fullName, setFullName] = useState(paramName || "");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authHint, setAuthHint] = useState("");
  const [adminDevEmail, setAdminDevEmail] = useState("");
  const [adminLoginNote, setAdminLoginNote] = useState("");
  const [otpEmailConfigured, setOtpEmailConfigured] = useState(true);
  const [backendFeedback, setBackendFeedback] = useState("");
  const [roleUnlocked, setRoleUnlocked] = useState(false);
  const [autofetchedEmail, setAutofetchedEmail] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = sessionStorage.getItem("apnasolar_registered_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.email && !email) {
          setEmail(parsed.email);
          setAutofetchedEmail(parsed.email);
        }
        if (parsed.name && !fullName) {
          setFullName(parsed.name);
        }
        if (parsed.role && !paramRole) {
          const mappedRole = parsed.role === "Customer" ? "Citizen" : parsed.role;
          setRole(mappedRole);
        }
      } else if (paramEmail && !email) {
        setEmail(paramEmail);
      }
    } catch (e) {
      console.warn("Error reading autofetch data:", e);
    }
  }, [email, fullName, paramEmail, paramRole]);

  useEffect(() => {
    if (step !== 2 || role !== "Admin") return;
    setLoginMethod("password");
    setAuthHint("");
    let cancelled = false;
    fetch(`${API_BASE}/auth/login-hints`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (typeof data.adminEmail === "string") {
          setAdminDevEmail(data.adminEmail);
          setEmail((current) => (current.trim() ? current : data.adminEmail));
        }
        if (typeof data.adminLoginNote === "string") {
          setAdminLoginNote(data.adminLoginNote);
        }
        if (typeof data.otpEmailConfigured === "boolean") {
          setOtpEmailConfigured(data.otpEmailConfigured);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [step, role]);

  useEffect(() => {
    if (step !== 2 || role === "Admin") return;
    let cancelled = false;
    fetch(`${API_BASE}/auth/login-hints`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (typeof data.otpEmailConfigured === "boolean") {
          setOtpEmailConfigured(data.otpEmailConfigured);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [step, role]);

  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const storedUserJson = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return sessionStorage.getItem("apnasolar_registered_user");
      } catch {
        return null;
      }
    },
    () => null
  );

  const storedUser = useMemo(() => {
    if (!storedUserJson) return null;
    try {
      return JSON.parse(storedUserJson) as { role?: string; email?: string; name?: string };
    } catch {
      return null;
    }
  }, [storedUserJson]);

  // Compute effective role & locked state combining URL params + client storage safely
  const effectiveLockedRole = roleUnlocked
    ? null
    : queryLockedRole || (isMounted && storedUser?.role ? (storedUser.role === "Customer" ? "Citizen" : storedUser.role) : null);

  const effectiveNotice = roleUnlocked
    ? null
    : queryNotice || (isMounted && storedUser && !paramRole ? `Registration successful! Please sign in through the ${storedUser.role === "Customer" ? "Citizen" : storedUser.role} portal.` : null);

  const handleNext = () => {
    setAuthError("");
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    setAuthError("");
    setStep((s) => s - 1);
  };

  // Direct Password Login (For Super Admin & Password-Enabled Users)
  const handlePasswordLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email || !email.includes("@")) {
      setAuthError("Please provide a valid email address.");
      return;
    }
    if (!password) {
      setAuthError("Please enter your account password.");
      return;
    }

    setIsLoading(true);
    setAuthError("");
    setAuthHint("");

    try {
      const response = await fetch(`${API_BASE}/auth/login-password`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role })
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        persistAuthSession(data.token, data.user);
        setStep(5);
        setTimeout(() => {
          const selected = LOGIN_ROLES.find(r => r.id === role);
          if (selected) {
            router.push(selected.route);
          } else if (role === "Admin") {
            router.push("/business/dashboard");
          } else if (role === "Installer") {
            router.push("/installer");
          } else {
            router.push("/portal");
          }
        }, 1800);
      } else {
        const feedback = apiAuthFeedback(data, "Authentication failed. Please check your credentials.");
        setAuthError(feedback.message);
        if (feedback.hint) setAuthHint(feedback.hint);
        if (feedback.emailSuggestion) setEmail(feedback.emailSuggestion);
      }
    } catch {
      setAuthError("Authentication failed. Please check your email and password.");
    } finally {
      setIsLoading(false);
    }
  };

  // 1. Send OTP Request to Backend Server
  const handleSendOtp = async () => {
    if (!email || !email.includes("@")) {
      setAuthError("Please provide a valid email address.");
      return;
    }

    setIsLoading(true);
    setAuthError("");

    try {
      const response = await fetch(`${API_BASE}/auth/send-otp`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role })
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        setBackendFeedback(data.message || `Code sent to ${email}`);
        handleNext();
      } else {
        setAuthError(apiErrorMessage(data, "Failed to send verification code. Please try again."));
      }
    } catch {
      setAuthError("Could not send a verification code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Verify OTP with Backend Server
  const handleVerifyOtp = async (e?: React.FormEvent, customCode?: string) => {
    if (e) e.preventDefault();
    const code = customCode || otp.join("");
    if (code.length < 6) {
      setAuthError("Please enter the complete 6-digit verification code.");
      return;
    }

    setIsLoading(true);
    setAuthError("");

    // Fallback name if empty: check sessionStorage/sessionStorage or use email prefix
    let resolvedName = fullName;
    if (!resolvedName && typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem("apnasolar_registered_user");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.name) resolvedName = parsed.name;
        }
      } catch {}
    }
    if (resolvedName && !fullName) {
      setFullName(resolvedName);
    }

    try {
      const response = await fetch(`${API_BASE}/auth/verify-otp`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: code, role, fullName: resolvedName })
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        if (data.user?.name) {
          setFullName(data.user.name);
        }
        persistAuthSession(data.token, data.user);
        handleNext();
      } else {
        setAuthError(apiErrorMessage(data, "Invalid verification code. Please check and re-enter."));
      }
    } catch {
      setAuthError("Could not verify code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const finishLogin = () => {
    setStep(5);
    setTimeout(() => {
      const selected = LOGIN_ROLES.find(r => r.id === role);
      if (selected) {
        router.push(selected.route);
      } else if (role === "Customer" || role === "Citizen") {
        router.push("/portal");
      } else if (role === "Installer") {
        router.push("/installer");
      } else {
        router.push("/business");
      }
    }, 1800);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      const pastedData = value.replace(/\D/g, "").slice(0, 6).split("");
      const newOtp = [...otp];
      pastedData.forEach((char, i) => {
        if (index + i < 6) newOtp[index + i] = char;
      });
      setOtp(newOtp);
      const nextIndex = Math.min(index + pastedData.length, 5);
      document.getElementById(`otp-${nextIndex}`)?.focus();

      // If full 6 digits are pasted, proceed immediately
      if (newOtp.join("").length === 6) {
        handleVerifyOtp(undefined, newOtp.join(""));
      }
      return;
    }
    
    // Only accept numeric digit
    const cleaned = value.replace(/\D/g, "");
    const newOtp = [...otp];
    newOtp[index] = cleaned;
    setOtp(newOtp);
    
    if (cleaned && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleVerifyOtp();
    } else if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const slideVars = {
    initial: { opacity: 0, scale: 0.98, y: 10 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.98, y: -10 }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center relative p-4 sm:p-6 overflow-y-auto">
      {/* Dark overlay backdrop to keep background preserved */}
      <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-md z-0" />
      
      {/* Main Login Modal Box */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={`w-full relative z-10 bg-white/95 backdrop-blur-xl border border-white/60 rounded-[32px] overflow-hidden shadow-2xl transition-all duration-300 my-auto ${
          step === 1 ? "max-w-2xl p-6 sm:p-8" : "max-w-md p-8"
        }`}
      >
        {/* Modal Top Header */}
        <div className="flex justify-between items-center mb-6">
          {step > 1 && step < 5 ? (
            <button 
              onClick={handleBack} 
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1 text-xs font-semibold"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
                <Sun className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-slate-900 tracking-tight text-lg">ApnaSolar</span>
            </div>
          )}
          
          <div className="text-center">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {step === 1 ? "Logins" : "ApnaSolar Portal"}
            </h1>
          </div>
          
          <button 
            onClick={() => router.push("/")}
            className="w-8 h-8 rounded-full bg-slate-900 text-white hover:bg-slate-800 flex items-center justify-center shadow-md transition-transform hover:scale-105"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Stages */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1" 
                {...slideVars} 
                transition={{ duration: 0.25 }} 
                className="flex flex-col"
              >
                {/* Registration Notification Banner */}
                {effectiveNotice && (
                  <div className="mb-5 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 flex items-center gap-2.5 text-xs font-semibold shadow-xs">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{effectiveNotice}</span>
                  </div>
                )}

                <p className="text-center text-xs text-slate-500 font-medium -mt-2 mb-6">
                  {effectiveLockedRole 
                    ? `Your account is registered as ${effectiveLockedRole === "Citizen" ? "Citizen / Customer" : effectiveLockedRole}. Click below to enter.`
                    : "Select your login category to access your customized dashboard"
                  }
                </p>
                
                {/* 3D-Styled Role Cards Grid */}
                <div className={`grid gap-3.5 sm:gap-4.5 ${effectiveLockedRole ? "grid-cols-1 max-w-xs mx-auto" : "grid-cols-2 sm:grid-cols-3"}`}>
                  {LOGIN_ROLES.filter((item) => !effectiveLockedRole || item.id === effectiveLockedRole).map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <motion.div
                        key={item.id}
                        whileHover={{ y: -4, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setRole(item.id);
                          if (item.id === "Admin") setLoginMethod("password");
                          handleNext();
                        }}
                        className={`group cursor-pointer rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between ${item.glowColor}`}
                      >
                        {/* Upper Illustration / Character 3D-Style Graphic Box */}
                        <div className={`w-full aspect-[4/3] bg-gradient-to-b ${item.iconBg} relative overflow-hidden flex items-center justify-center p-3`}>
                          <div className="absolute inset-0 bg-radial from-white/70 via-transparent to-transparent opacity-80" />
                          
                          <div className="relative z-10 w-full h-full flex items-center justify-center">
                            <Image 
                              src={item.avatarUrl} 
                              alt={item.title}
                              fill
                              unoptimized
                              sizes="(max-width: 768px) 50vw, 33vw"
                              className="object-cover object-top rounded-xl sm:rounded-2xl shadow-sm filter drop-shadow-md group-hover:scale-105 transition-transform duration-300" 
                            />
                            
                            {/* Showcase Pill Badge for preview roles */}
                            {item.previewTag && (
                              <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-amber-300/30 shadow-xs z-20">
                                {item.previewTag}
                              </div>
                            )}

                            {/* Floating Role Icon Badge */}
                            <div className="absolute bottom-1.5 right-1.5 p-1.5 rounded-xl bg-white/95 backdrop-blur-md shadow-md text-slate-800 border border-white z-20">
                              <IconComponent className="w-3.5 h-3.5" />
                            </div>
                          </div>
                        </div>

                        {/* Lower Action & Title Strip */}
                        <div className={`p-2.5 sm:p-3 text-center ${item.badgeBg} transition-colors flex flex-col items-center justify-center min-h-[58px]`}>
                          <p className={`font-bold text-xs sm:text-[13px] tracking-tight ${item.badgeText} leading-snug line-clamp-1`}>
                            {item.title}
                          </p>
                          <span className="text-[10px] text-slate-500 font-medium truncate max-w-full">
                            {item.subtitle}
                          </span>
                          <div className="flex items-center justify-center mt-1">
                            <ChevronRight className={`w-3.5 h-3.5 ${item.arrowColor} stroke-[2.5] group-hover:translate-x-1 transition-transform`} />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {effectiveLockedRole && (
                  <div className="mt-4 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setRoleUnlocked(true);
                        if (typeof window !== "undefined") {
                          sessionStorage.removeItem("apnasolar_registered_user");
                        }
                      }}
                      className="text-xs text-slate-400 hover:text-slate-700 underline"
                    >
                      Sign into a different role category
                    </button>
                  </div>
                )}

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Don&apos;t have an account?</span>
                  <button 
                    onClick={() => router.push("/register")}
                    className="font-bold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Register as Partner or Customer
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" {...slideVars} transition={{duration: 0.3}} className="flex flex-col">
                <div className="mb-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200/60 inline-block mb-2">
                    {role} Login
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Sign in to your account</h2>
                  <p className="text-slate-500 text-xs mt-1">
                    {role === "Admin"
                      ? "Administrators sign in with the platform password (not OTP)."
                      : "Choose your preferred authentication method."}
                  </p>
                </div>

                {role === "Admin" && adminDevEmail && (
                  <div className="mb-4 p-3.5 rounded-xl bg-blue-50 border border-blue-200/80 text-blue-950 text-xs space-y-2">
                    <p className="font-bold">Local development administrator</p>
                    <p className="font-medium">
                      Email must match <span className="font-mono text-[11px]">{adminDevEmail}</span> exactly — check spelling
                      (e.g. <span className="font-mono">solar</span>, not <span className="font-mono">soalr</span>).
                    </p>
                    {adminLoginNote && <p className="text-blue-800/90">{adminLoginNote}</p>}
                    <button
                      type="button"
                      onClick={() => {
                        setEmail(adminDevEmail);
                        setAuthError("");
                        setAuthHint("");
                      }}
                      className="text-blue-700 font-bold hover:underline"
                    >
                      Fill correct admin email
                    </button>
                  </div>
                )}

                {/* Authentication Method Segment Toggle */}
                {role !== "Admin" && (
                <div className="mb-5 p-1 bg-slate-100 rounded-2xl border border-slate-200/80 grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError("");
                      setLoginMethod("otp");
                    }}
                    className={`py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      loginMethod === "otp"
                        ? "bg-white text-blue-600 shadow-sm border border-slate-200/60"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>Quick OTP Code</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthError("");
                      setLoginMethod("password");
                    }}
                    className={`py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      loginMethod === "password"
                        ? "bg-white text-blue-600 shadow-sm border border-slate-200/60"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Password Login</span>
                  </button>
                </div>
                )}

                {authError && (
                  <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold space-y-1.5">
                    <p>{authError}</p>
                    {authHint && <p className="text-red-700/90 font-medium">{authHint}</p>}
                  </div>
                )}

                {loginMethod === "otp" && role !== "Admin" ? (
                  <div className="space-y-4">
                    {!otpEmailConfigured && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-950 text-xs font-medium">
                        Live email is not configured. After you send a code, check the backend API terminal for the 6-digit OTP until EMAIL_* or SENDGRID_API_KEY is set in backend/.env.
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700 block">Email Address</label>
                        {autofetchedEmail && email === autofetchedEmail && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                            Autofetched
                          </span>
                        )}
                      </div>
                      <Input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com" 
                        className="bg-white border-slate-200 text-slate-900 h-13 rounded-2xl px-4 shadow-xs focus-visible:ring-blue-600 focus-visible:border-blue-600" 
                      />
                    </div>
                    <Button 
                      onClick={handleSendOtp} 
                      disabled={isLoading}
                      className="w-full h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25"
                    >
                      {isLoading ? "Connecting to ApnaSolar Server..." : "Send OTP Code"}
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handlePasswordLogin} className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700 block">Email Address</label>
                        {autofetchedEmail && email === autofetchedEmail && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                            Autofetched
                          </span>
                        )}
                      </div>
                      <Input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={role === "Admin" && adminDevEmail ? adminDevEmail : "name@company.com"}
                        className="bg-white border-slate-200 text-slate-900 h-13 rounded-2xl px-4 shadow-xs focus-visible:ring-blue-600 focus-visible:border-blue-600" 
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">Password</label>
                      <div className="relative">
                        <Input 
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••" 
                          className="bg-white border-slate-200 text-slate-900 h-13 rounded-2xl px-4 pr-11 shadow-xs focus-visible:ring-blue-600 focus-visible:border-blue-600" 
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <Link href="/forgot-password" className="text-xs font-semibold text-blue-600 hover:underline">
                        Forgot password?
                      </Link>
                    </div>

                    <Button 
                      type="submit"
                      disabled={isLoading}
                      className="w-full h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25"
                    >
                      {isLoading ? "Authenticating..." : `Sign In as ${role}`}
                    </Button>
                  </form>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" {...slideVars} transition={{duration: 0.3}} className="flex flex-col">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Check your inbox</h2>
                  <p className="text-slate-500 text-xs mt-1">
                    {backendFeedback || "Enter the 6-digit code sent to your registered email."}
                  </p>
                </div>

                {authError && (
                  <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} className="space-y-6">
                  <div className="flex gap-2 sm:gap-2.5 justify-between">
                    {otp.map((digit, i) => (
                      <Input 
                        key={i} 
                        id={`otp-${i}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        className="w-11 sm:w-12 h-13 text-center text-xl font-bold bg-white border-slate-200 text-slate-900 rounded-2xl shadow-xs focus-visible:ring-4 focus-visible:ring-blue-500/20 focus-visible:border-blue-600 transition-all p-0" 
                      />
                    ))}
                  </div>

                  <Button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 cursor-pointer"
                  >
                    {isLoading ? "Verifying with Backend..." : "Verify Code"}
                  </Button>
                </form>

                <div className="mt-4 text-center">
                  <button 
                    type="button"
                    onClick={handleSendOtp}
                    className="text-xs text-slate-500 hover:text-blue-600 font-medium"
                  >
                    Didn&apos;t receive code? Resend OTP
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step4" {...slideVars} transition={{duration: 0.3}} className="flex flex-col">
                <div className="mb-6">
                  {fullName && (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60 inline-flex items-center gap-1.5 mb-2">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Details Autofetched from Registration
                    </span>
                  )}
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Complete Profile</h2>
                  <p className="text-slate-500 text-xs mt-1">
                    {fullName ? `Welcome back, ${fullName}! Confirm to launch your console.` : "Provide your credentials to securely enter the portal."}
                  </p>
                </div>

                <div className="space-y-3.5 mb-6">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Full Name</label>
                    <Input 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name / Representative" 
                      className="bg-white border-slate-200 text-slate-900 h-13 rounded-2xl px-4 shadow-xs focus-visible:ring-blue-600 focus-visible:border-blue-600" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Password (Optional)</label>
                    <Input 
                      type="password" 
                      placeholder="Password (Optional for OTP quick login)" 
                      className="bg-white border-slate-200 text-slate-900 h-13 rounded-2xl px-4 shadow-xs focus-visible:ring-blue-600 focus-visible:border-blue-600" 
                    />
                  </div>
                </div>
                <Button 
                  onClick={finishLogin} 
                  className="w-full h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25"
                >
                  Launch {role} Dashboard
                </Button>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div key="step5" {...slideVars} transition={{duration: 0.3}} className="flex flex-col items-center justify-center text-center py-2">
                {/* 3D WebGL Animated Success Gyroscope & Particle Core */}
                <motion.div 
                  initial={{ scale: 0.3, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 18 }}
                  className="mb-2 relative"
                >
                  <AuthSuccess3D />
                </motion.div>

                <motion.h2 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="text-3xl font-black text-slate-900 tracking-tight mb-1.5"
                >
                  Authenticated!
                </motion.h2>

                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  className="text-slate-500 text-sm font-medium"
                >
                  Opening your {role === "Citizen" ? "Citizen" : role} control panel...
                </motion.p>

                {/* Animated Neon Progress Bar (Matches the user's uploaded image) */}
                <div className="mt-6 w-56 h-2 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60 shadow-inner">
                  <motion.div 
                    initial={{ width: "0%" }} 
                    animate={{ width: "100%" }} 
                    transition={{ duration: 1.6, ease: "easeInOut" }}
                    className="h-full bg-blue-600 rounded-full shadow-md shadow-blue-500/50"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

export default function ProgressiveLogin() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-300">Loading ApnaSolar Portal...</span>
        </div>
      </div>
    }>
      <LoginFormContent />
    </Suspense>
  );
}