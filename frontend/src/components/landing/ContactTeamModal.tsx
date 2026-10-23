"use client";

import React, { useState } from "react";
import { 
  Send, 
  CheckCircle2, 
  MessageSquare, 
  ShieldCheck, 
  X,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ContactTeamModal({ isOpen, onClose }: ContactModalProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    propertyType: "Residential Rooftop",
    city: "",
    message: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      // Save contact request to sessionStorage so it syncs with admin leads
      try {
        const existingLeads = JSON.parse(sessionStorage.getItem("apnasolar_leads") || "[]");
        const newLead = {
          id: `LEAD-${Date.now().toString().slice(-4)}`,
          name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          city: formData.city || "New Delhi",
          propertyType: formData.propertyType,
          notes: formData.message,
          source: "Landing Contact Modal",
          status: "New",
          createdAt: new Date().toISOString()
        };
        existingLeads.unshift(newLead);
        sessionStorage.setItem("apnasolar_leads", JSON.stringify(existingLeads));
      } catch {}

      setIsSubmitting(false);
      setIsSuccess(true);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-[32px] max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 animate-in zoom-in-95 duration-200 overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Contact Our Solar Engineering Team</h3>
              <p className="text-xs text-slate-500">We typically reply within 2 business hours</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSuccess ? (
          <div className="py-12 text-center space-y-4 relative z-10 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-black text-slate-900">Message Received!</h4>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Thank you, <strong>{formData.fullName}</strong>. One of our senior solar design engineers has been assigned to your inquiry and will call you on <strong>{formData.phone || formData.email}</strong> shortly.
            </p>
            <div className="pt-3">
              <Button
                onClick={() => {
                  setIsSuccess(false);
                  onClose();
                }}
                className="rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5"
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4 relative z-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
                <Input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. Vikramaditya Sen"
                  className="h-10 rounded-xl text-xs bg-slate-50/70 border-slate-200"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Email Address *</label>
                <Input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="vikram@company.com"
                  className="h-10 rounded-xl text-xs bg-slate-50/70 border-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Phone / WhatsApp Number *</label>
                <Input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="h-10 rounded-xl text-xs bg-slate-50/70 border-slate-200"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Property / Solar Scope</label>
                <select
                  value={formData.propertyType}
                  onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50/70 border border-slate-200 text-xs font-medium text-slate-800 outline-none"
                >
                  <option value="Residential Rooftop">Residential Rooftop (1-10 kW)</option>
                  <option value="Commercial Rooftop">Commercial &amp; Office (10-100 kW)</option>
                  <option value="Industrial Factory">Industrial &amp; Megawatt (&gt;100 kW)</option>
                  <option value="EPC Franchise">EPC Franchise Partnership</option>
                  <option value="Solar Accessories">Solar Equipment &amp; Accessories</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">City / Location</label>
              <Input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="e.g. New Delhi, Gurugram, Bengaluru"
                className="h-10 rounded-xl text-xs bg-slate-50/70 border-slate-200"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">How can our engineering team help?</label>
              <textarea
                rows={3}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Tell us about your rooftop area, monthly power consumption, or specific requirements..."
                className="w-full p-3 rounded-xl bg-slate-50/70 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero spam &bull; Confidential technical assessment</span>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-2.5 shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Message to Team</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}