"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sun, Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { API_BASE, apiErrorMessage } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [devNote, setDevNote] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setDevNote("");

    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setSuccessMsg(data.message || "If an account exists, reset instructions were sent.");
        if (data.devNote) setDevNote(data.devNote);
      } else {
        setErrorMsg(apiErrorMessage(data, "Could not send reset instructions."));
      }
    } catch {
      setErrorMsg("Could not reach the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center relative p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-md z-0" />
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md relative z-10 bg-white/95 backdrop-blur-xl border border-white/60 rounded-[32px] shadow-2xl p-8"
      >
        <Link href="/login" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-4">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to login
        </Link>

        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
            <Sun className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-slate-900">ApnaSolar</span>
        </div>

        <h1 className="text-2xl font-black text-slate-900 mb-1">Forgot password</h1>
        <p className="text-xs text-slate-500 mb-6">We will email a secure reset link if this address is registered.</p>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold">{errorMsg}</div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold space-y-1">
            <p>{successMsg}</p>
            {devNote && <p className="text-amber-800 font-medium">{devNote}</p>}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Email address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="h-12 pl-10 rounded-2xl"
                required
              />
            </div>
          </div>
          <Button type="submit" disabled={isLoading} className="w-full h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 font-bold">
            {isLoading ? "Sending..." : "Send reset link"}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
