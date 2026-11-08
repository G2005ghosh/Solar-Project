"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calendar, Clock, MapPin, CheckCircle2, ShieldCheck,
  ArrowRight, Phone, Sparkles, Building2, User, Mail,
  ArrowLeft, Home, Zap, Layers, Factory
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import Header from "@/components/layout/Header";
import { api } from "@/lib/api";

const TIME_SLOTS = [
  "09:00 AM - 11:00 AM",
  "11:30 AM - 01:30 PM",
  "02:00 PM - 04:00 PM",
  "04:30 PM - 06:30 PM",
];

const PROPERTY_TYPES = [
  { id: "residential", label: "Residential", hint: "Independent house / villa", icon: Home },
  { id: "commercial", label: "Commercial", hint: "Office / shop / institution", icon: Building2 },
  { id: "industrial", label: "Industrial", hint: "Factory / warehouse", icon: Factory },
];

const ROOF_TYPES = [
  { id: "rcc", label: "RCC / Concrete" },
  { id: "metal", label: "Metal sheet" },
  { id: "tiled", label: "Tiled" },
  { id: "other", label: "Other" },
];

const SHADING_OPTIONS = [
  { id: "none", label: "Mostly unshaded" },
  { id: "partial", label: "Partial shade" },
  { id: "heavy", label: "Heavy shade" },
];

function suggestedKw(monthlyKwh: string) {
  const kwh = Number(monthlyKwh);
  if (!Number.isFinite(kwh) || kwh <= 0) return 0;
  return Math.max(1, Math.round((kwh / 120) * 10) / 10);
}

export default function BookSurvey() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    propertyType: "residential",
    ownership: "owned",
    roofType: "rcc",
    roofAreaSqft: "",
    shading: "none",
    monthlyKwh: "",
    monthlyBill: "",
    desiredKw: "",
    connectionType: "single-phase",
    preferredDate: "",
    preferredTime: TIME_SLOTS[0],
    notes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [bookedReference, setBookedReference] = useState("");
  const [bookedProjectId, setBookedProjectId] = useState("");

  const estimatedKw = useMemo(() => suggestedKw(formData.monthlyKwh), [formData.monthlyKwh]);
  const systemKw = Number(formData.desiredKw) > 0 ? Number(formData.desiredKw) : estimatedKw;

  const update = (patch: Partial<typeof formData>) => setFormData((prev) => ({ ...prev, ...patch }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.address.trim()) {
      toast.error("Please fill in name, email, phone, and property address.");
      return;
    }
    if (!formData.monthlyKwh || Number(formData.monthlyKwh) <= 0) {
      toast.error("Enter your average monthly electricity use in kWh.");
      return;
    }

    setIsSubmitting(true);

    try {
      const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
      const isMobile = /mobile|android|iphone|ipad/i.test(ua);
      const isTablet = /tablet|ipad/i.test(ua);
      const clientDevice = isTablet ? "Tablet" : (isMobile ? "Mobile" : "Desktop");

      let clientOs = "Windows";
      if (/iphone/i.test(ua)) clientOs = "iOS (iPhone)";
      else if (/ipad/i.test(ua)) clientOs = "iPadOS";
      else if (/android/i.test(ua)) clientOs = "Android";
      else if (/macintosh|mac os x/i.test(ua)) clientOs = "macOS";
      else if (/linux/i.test(ua)) clientOs = "Linux";

      let clientBrowser = "Chrome";
      if (/edg/i.test(ua)) clientBrowser = "Edge";
      else if (/firefox|fxios/i.test(ua)) clientBrowser = "Firefox";
      else if (/safari/i.test(ua) && !/chrome/i.test(ua)) clientBrowser = "Safari";

      const referrer = typeof document !== "undefined" && document.referrer
        ? document.referrer
        : (window.location.search ? `Campaign / Partner Link: ${window.location.search}` : "Website Direct (apnasolar.in)");

      const landingPage = typeof window !== "undefined" ? window.location.pathname : "/book-survey";

      const response = await api.post<{ lead?: { id?: string }; projectId?: string }>("/business/surveys", {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        pincode: formData.pincode,
        propertyType: formData.propertyType,
        ownership: formData.ownership,
        roofType: formData.roofType,
        roofAreaSqft: formData.roofAreaSqft ? Number(formData.roofAreaSqft) : null,
        shading: formData.shading,
        monthlyKwh: Number(formData.monthlyKwh),
        monthlyBill: formData.monthlyBill ? Number(formData.monthlyBill) : null,
        desiredKw: systemKw || null,
        connectionType: formData.connectionType,
        preferredDate: formData.preferredDate || new Date().toISOString().split("T")[0],
        preferredTime: formData.preferredTime,
        notes: formData.notes || "",
        referrer,
        landingPage,
        clientDevice,
        clientBrowser,
        clientOs,
      });

      const surveyId = response?.lead?.id
        ? `LD-${String(response.lead.id).substring(0, 6).toUpperCase()}`
        : `SRV-${Math.floor(1000 + Math.random() * 9000)}`;

      setBookedReference(surveyId);
      setBookedProjectId(response?.projectId || "");
      setIsSubmitted(true);
      toast.success("Site survey request received. Our team will confirm the visit.");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not book the survey. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900 flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-16 px-4 md:px-8 container mx-auto max-w-6xl">
        <div className="mb-6">
          <Link href="/">
            <Button
              variant="ghost"
              size="sm"
              className="group inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-full px-3.5 py-2 font-medium text-xs md:text-sm"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to Home</span>
            </Button>
          </Link>
        </div>

        <AnimatePresence mode="wait">
          {!isSubmitted ? (
            <motion.div
              key="booking-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-4 space-y-6 pt-2 lg:sticky lg:top-28">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold tracking-wide uppercase">
                  <Sparkles className="w-3.5 h-3.5" />
                  Free site assessment
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                  Professional rooftop{" "}
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    solar survey
                  </span>
                </h1>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                  Share your consumption and roof details so the engineer arrives with the right kit, a sized proposal, and DISCOM-ready notes.
                </p>
                <div className="space-y-3">
                  {[
                    { title: "Sized to your kWh", desc: "We convert monthly usage into a realistic kW recommendation." },
                    { title: "Roof & shade check", desc: "RCC, metal, or tiled roofs with access and shading notes." },
                    { title: "Subsidy-ready visit", desc: "PM Surya Ghar eligibility discussed on site." },
                  ].map((item) => (
                    <div key={item.title} className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80">
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center gap-3">
                  <ShieldCheck className="w-8 h-8 text-blue-600 shrink-0" />
                  <p className="text-xs text-blue-900 font-medium">
                    MNRE-aligned survey process. No obligation to buy after the visit.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-8">
                <form onSubmit={handleSubmit} className="bg-white border border-slate-200/90 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/40 space-y-8">
                  <div className="pb-4 border-b border-slate-100">
                    <h2 className="text-2xl font-bold text-slate-900">Book a site survey</h2>
                    <p className="text-sm text-slate-500 mt-1">Takes about 2 minutes. Fields marked * are required.</p>
                  </div>

                  <section className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">1. Contact</h3>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" /> Full name <span className="text-rose-500">*</span>
                      </label>
                      <Input required value={formData.name} onChange={(e) => update({ name: e.target.value })} placeholder="Full name as on electricity bill" className="h-11 bg-slate-50/60 border-slate-200 rounded-xl" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" /> Email <span className="text-rose-500">*</span>
                        </label>
                        <Input required type="email" value={formData.email} onChange={(e) => update({ email: e.target.value })} placeholder="you@email.com" className="h-11 bg-slate-50/60 border-slate-200 rounded-xl" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone <span className="text-rose-500">*</span>
                        </label>
                        <Input required type="tel" value={formData.phone} onChange={(e) => update({ phone: e.target.value })} placeholder="+91 98XXX XXXXX" className="h-11 bg-slate-50/60 border-slate-200 rounded-xl" />
                      </div>
                    </div>
                  </section>

                  <section className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">2. Property</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {PROPERTY_TYPES.map((type) => {
                        const Icon = type.icon;
                        const active = formData.propertyType === type.id;
                        return (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => update({ propertyType: type.id })}
                            className={`text-left p-3.5 rounded-2xl border transition-all ${active ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 bg-slate-50/50 hover:border-slate-300"}`}
                          >
                            <Icon className={`w-4 h-4 mb-2 ${active ? "text-blue-600" : "text-slate-400"}`} />
                            <p className="text-sm font-bold text-slate-900">{type.label}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{type.hint}</p>
                          </button>
                        );
                      })}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> Site address <span className="text-rose-500">*</span>
                      </label>
                      <Input required value={formData.address} onChange={(e) => update({ address: e.target.value })} placeholder="House / plot, street, area" className="h-11 bg-slate-50/60 border-slate-200 rounded-xl" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">City</label>
                        <Input value={formData.city} onChange={(e) => update({ city: e.target.value })} placeholder="City" className="h-11 bg-slate-50/60 border-slate-200 rounded-xl" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">PIN code</label>
                        <Input value={formData.pincode} onChange={(e) => update({ pincode: e.target.value })} placeholder="6-digit PIN" className="h-11 bg-slate-50/60 border-slate-200 rounded-xl" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Ownership</label>
                        <select value={formData.ownership} onChange={(e) => update({ ownership: e.target.value })} className="w-full h-11 px-3 bg-slate-50/60 border border-slate-200 rounded-xl text-sm">
                          <option value="owned">Self-owned</option>
                          <option value="rented">Rented / lease</option>
                          <option value="society">Housing society</option>
                        </select>
                      </div>
                    </div>
                  </section>

                  <section className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">3. Energy requirement</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-slate-400" /> Monthly usage (kWh) <span className="text-rose-500">*</span>
                        </label>
                        <Input
                          required
                          type="number"
                          min={1}
                          step="1"
                          value={formData.monthlyKwh}
                          onChange={(e) => update({ monthlyKwh: e.target.value })}
                          placeholder="e.g. 450"
                          className="h-11 bg-slate-50/60 border-slate-200 rounded-xl"
                        />
                        <p className="text-[11px] text-slate-500">From your electricity bill (units this month).</p>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Monthly bill (₹)</label>
                        <Input type="number" min={0} value={formData.monthlyBill} onChange={(e) => update({ monthlyBill: e.target.value })} placeholder="Optional" className="h-11 bg-slate-50/60 border-slate-200 rounded-xl" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Desired system size (kW)</label>
                        <Input type="number" min={1} step="0.1" value={formData.desiredKw} onChange={(e) => update({ desiredKw: e.target.value })} placeholder={estimatedKw ? String(estimatedKw) : "Auto from kWh"} className="h-11 bg-slate-50/60 border-slate-200 rounded-xl" />
                        {estimatedKw > 0 && (
                          <p className="text-[11px] text-blue-700 font-medium">Suggested ~{estimatedKw} kW for {formData.monthlyKwh} kWh/month.</p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Supply type</label>
                        <select value={formData.connectionType} onChange={(e) => update({ connectionType: e.target.value })} className="w-full h-11 px-3 bg-slate-50/60 border border-slate-200 rounded-xl text-sm">
                          <option value="single-phase">Single phase</option>
                          <option value="three-phase">Three phase</option>
                          <option value="unsure">Not sure</option>
                        </select>
                      </div>
                    </div>
                  </section>

                  <section className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">4. Roof & shading</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ROOF_TYPES.map((roof) => (
                        <button
                          key={roof.id}
                          type="button"
                          onClick={() => update({ roofType: roof.id })}
                          className={`px-3 py-2.5 rounded-xl text-xs font-semibold border ${formData.roofType === roof.id ? "border-blue-500 bg-blue-50 text-blue-800" : "border-slate-200 text-slate-600 bg-slate-50"}`}
                        >
                          {roof.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-slate-400" /> Approx. roof area (sq.ft)
                        </label>
                        <Input type="number" min={0} value={formData.roofAreaSqft} onChange={(e) => update({ roofAreaSqft: e.target.value })} placeholder="e.g. 800" className="h-11 bg-slate-50/60 border-slate-200 rounded-xl" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Shading</label>
                        <select value={formData.shading} onChange={(e) => update({ shading: e.target.value })} className="w-full h-11 px-3 bg-slate-50/60 border border-slate-200 rounded-xl text-sm">
                          {SHADING_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>{opt.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </section>

                  <section className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">5. Visit slot</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" /> Preferred date
                        </label>
                        <Input type="date" value={formData.preferredDate} min={new Date().toISOString().split("T")[0]} onChange={(e) => update({ preferredDate: e.target.value })} className="h-11 bg-slate-50/60 border-slate-200 rounded-xl" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> Time window
                        </label>
                        <select value={formData.preferredTime} onChange={(e) => update({ preferredTime: e.target.value })} className="w-full h-11 px-3 bg-slate-50/60 border border-slate-200 rounded-xl text-sm">
                          {TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>{slot}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Notes for the engineer</label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => update({ notes: e.target.value })}
                        rows={3}
                        placeholder="Gate code, parking, terrace access, inverter preference…"
                        className="w-full px-3 py-2.5 bg-slate-50/60 border border-slate-200 rounded-xl text-sm resize-y min-h-[88px]"
                      />
                    </div>
                  </section>

                  <Button type="submit" disabled={isSubmitting} className="w-full h-12 text-base font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25">
                    {isSubmitting ? "Submitting survey request…" : (
                      <span className="inline-flex items-center gap-2">Submit survey request <ArrowRight className="w-4 h-4" /></span>
                    )}
                  </Button>
                  <p className="text-center text-xs text-slate-400">We only use this information to schedule the visit and size your system.</p>
                </form>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="booking-success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-xl mx-auto bg-white border border-slate-200/90 rounded-3xl p-8 shadow-2xl text-center"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-mono mb-3">
                Reference: <span className="font-bold text-slate-900">{bookedReference}</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-2">Survey request received</h2>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                Thank you, <span className="font-semibold text-slate-900">{formData.name}</span>. We logged a site visit for{" "}
                <span className="font-semibold text-slate-900">{formData.address}</span>.
              </p>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 text-left text-xs space-y-2 mb-6">
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Monthly usage</span>
                  <span className="font-semibold text-slate-900">{formData.monthlyKwh} kWh</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Proposed size</span>
                  <span className="font-semibold text-slate-900">{systemKw || "—"} kW</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Preferred slot</span>
                  <span className="font-semibold text-slate-900">{formData.preferredDate || "To be confirmed"} · {formData.preferredTime}</span>
                </div>
                {bookedProjectId ? (
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Project file</span>
                    <span className="font-semibold text-blue-600">{bookedProjectId}</span>
                  </div>
                ) : null}
              </div>
              <Link href="/">
                <Button variant="outline" className="rounded-xl border-slate-200 text-slate-700 px-6 py-2.5 font-semibold">
                  <Home className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
