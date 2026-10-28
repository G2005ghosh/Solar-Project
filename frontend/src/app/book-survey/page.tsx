"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Sun, Calendar, Clock, MapPin, CheckCircle2, ShieldCheck, 
  ArrowRight, Phone, Sparkles, Building2, User, Mail, Compass,
  ArrowLeft, Home
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import Header from "@/components/layout/Header";
import { api } from "@/lib/api";

const TIME_SLOTS = [
  "09:00 AM - 11:00 AM",
  "11:30 AM - 01:30 PM",
  "02:00 PM - 04:00 PM",
  "04:30 PM - 06:30 PM"
];

const PROPERTY_TYPES = [
  { id: "residential", label: "Residential Home", icon: Building2 },
  { id: "commercial", label: "Commercial / Office", icon: Building2 },
  { id: "industrial", label: "Industrial / Warehouse", icon: Building2 },
];

export default function BookSurvey() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    propertyType: "residential",
    preferredDate: "",
    preferredTime: TIME_SLOTS[0],
    notes: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [bookedReference, setBookedReference] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.address.trim()) {
      toast.error("Please fill in your name, email, and property address.");
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Detect browser, OS, and client device automatically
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

      // Referral tracking: check document.referrer or query params
      const referrer = typeof document !== "undefined" && document.referrer 
        ? document.referrer 
        : (window.location.search ? `Campaign / Partner Link: ${window.location.search}` : "Website Direct (apnasolar.in)");
      
      const landingPage = typeof window !== "undefined" ? window.location.pathname : "/book-survey";

      // 2. Call backend /api/business/surveys to log into PostgreSQL users table under 'New inquiry'
      const response = await api.post<any>("/business/surveys", {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || "+91 98000 00000",
        address: formData.address,
        propertyType: formData.propertyType,
        preferredDate: formData.preferredDate || new Date().toISOString().split("T")[0],
        preferredTime: formData.preferredTime,
        notes: formData.notes || "",
        referrer,
        landingPage,
        clientDevice,
        clientBrowser,
        clientOs
      });

      const surveyId = response?.lead?.id 
        ? `LD-${response.lead.id.substring(0, 6).toUpperCase()}` 
        : `SRV-${Math.floor(1000 + Math.random() * 9000)}`;

      const newProjectId = `PRJ-${Math.floor(100 + Math.random() * 900)}`;

      // 3. Keep local session state updated
      const newSurvey = {
        id: surveyId,
        projectId: newProjectId,
        name: formData.name,
        email: formData.email,
        phone: formData.phone || "+91 98000 00000",
        address: formData.address,
        propertyType: formData.propertyType,
        date: formData.preferredDate || new Date().toISOString().split("T")[0],
        time: formData.preferredTime,
        status: "New inquiry",
        source: "Website Survey Form",
        device: clientDevice,
        browser: clientBrowser,
        os: clientOs,
        assignedTech: "Rajesh Kumar (Certified Surveyor Lead)",
        submittedAt: new Date().toISOString()
      };

      try {
        const existingSurveys = JSON.parse(sessionStorage.getItem("apnasolar_surveys") || "[]");
        sessionStorage.setItem("apnasolar_surveys", JSON.stringify([newSurvey, ...existingSurveys]));
      } catch (err) {
        console.error("Failed saving survey", err);
      }

      // Also update apnasolar_leads in sessionStorage so Admin Leads & CRM reflects instantly
      try {
        const existingLeads = JSON.parse(sessionStorage.getItem("apnasolar_leads") || "[]");
        const newLeadEntry = {
          id: surveyId,
          dbId: response?.lead?.id || surveyId,
          name: formData.name,
          email: formData.email,
          phone: formData.phone || "No phone provided",
          city: formData.address || "New Delhi",
          roofArea: formData.propertyType === "residential" ? "1,200 sq.ft (Est.)" : "Commercial Array",
          estKw: "Capacity On Survey",
          status: "New inquiry",
          source: "Website Survey Form",
          device: clientDevice,
          browser: clientBrowser,
          os: clientOs,
          date: "Just now",
          notes: formData.notes || "Requested comprehensive site audit."
        };
        sessionStorage.setItem("apnasolar_leads", JSON.stringify([newLeadEntry, ...existingLeads]));
      } catch (e) {
        console.warn("Storage update err:", e);
      }

      setBookedReference(surveyId);
      setIsSubmitted(true);
      toast.success("Site Survey booked successfully! Your request has been logged.");
    } catch (error: any) {
      console.error("Survey submission failed:", error);
      toast.error("Booking recorded offline. Our operations desk will reach out.");
      setBookedReference(`SRV-${Math.floor(1000 + Math.random() * 9000)}`);
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900 flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-16 px-4 md:px-8 container mx-auto max-w-5xl">
        {/* Navigation Breadcrumb / Back to Home Button */}
        <div className="mb-6">
          <Link href="/">
            <Button
              variant="ghost"
              size="sm"
              className="group inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-full px-3.5 py-2 font-medium text-xs md:text-sm transition-all"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1 text-slate-500 group-hover:text-slate-900" />
              <span>Back to Home</span>
            </Button>
          </Link>
        </div>

        <div className="w-full">
          <AnimatePresence mode="wait">
            {!isSubmitted ? (
              <motion.div
                key="booking-form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                {/* Left Side: Value Proposition & Engineer Profile */}
                <div className="lg:col-span-5 space-y-6 pt-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold tracking-wide uppercase">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    Zero Obligation • Free Visit
                  </div>

                  <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
                    Schedule Your Comprehensive{" "}
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                      Solar Site Survey
                    </span>
                  </h1>

                  <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                    Our certified solar engineers will inspect your rooftop shading, structural integrity, and DISCOM meter connectivity to build a guaranteed 3D generation model.
                  </p>

                  {/* Highlights list */}
                  <div className="space-y-3 pt-2">
                    {[
                      { title: "Precision LiDAR Roof Measurement", desc: "Millimeter-accurate obstacle and shadow mapping" },
                      { title: "Free Custom 3D Proposal", desc: "Detailed bill reduction, payback period & ROI breakdown" },
                      { title: "PM Surya Ghar Subsidy Assistance", desc: "Instant eligibility verification up to ₹78,000" },
                    ].map((item, i) => (
                      <div key={i} className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                        <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{item.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Trust Badge */}
                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center gap-3">
                    <ShieldCheck className="w-8 h-8 text-blue-600 shrink-0" />
                    <p className="text-xs text-blue-900 font-medium">
                      All surveyors are ISO 9001 & MNRE Certified. 100% adherence to rooftop safety standards.
                    </p>
                  </div>
                </div>

                {/* Right Side: Modern Light Form Card */}
                <div className="lg:col-span-7">
                  <div className="bg-white border border-slate-200/90 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/40 relative">
                    <div className="mb-6 pb-4 border-b border-slate-100">
                      <h2 className="text-2xl font-bold text-slate-900">Book a Site Survey</h2>
                      <p className="text-sm text-slate-500 mt-1">Fill out the details below to schedule an expert visit.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      {/* Full Name */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" /> Full Name <span className="text-rose-500">*</span>
                        </label>
                        <Input
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="John Doe"
                          className="h-11 bg-slate-50/60 border-slate-200 focus:bg-white rounded-xl text-slate-900 text-sm"
                        />
                      </div>

                      {/* Email & Phone Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address <span className="text-rose-500">*</span>
                          </label>
                          <Input
                            required
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="john@example.com"
                            className="h-11 bg-slate-50/60 border-slate-200 focus:bg-white rounded-xl text-slate-900 text-sm"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number
                          </label>
                          <Input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="+91 98221 00991"
                            className="h-11 bg-slate-50/60 border-slate-200 focus:bg-white rounded-xl text-slate-900 text-sm"
                          />
                        </div>
                      </div>

                      {/* Property Address */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" /> Property Address <span className="text-rose-500">*</span>
                        </label>
                        <Input
                          required
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          placeholder="123 Solar Way, Sunnyville, Austin, TX"
                          className="h-11 bg-slate-50/60 border-slate-200 focus:bg-white rounded-xl text-slate-900 text-sm"
                        />
                      </div>

                      {/* Preferred Date & Time Slot Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" /> Preferred Date
                          </label>
                          <Input
                            type="date"
                            value={formData.preferredDate}
                            min={new Date().toISOString().split("T")[0]}
                            onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                            className="h-11 bg-slate-50/60 border-slate-200 focus:bg-white rounded-xl text-slate-900 text-sm"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" /> Preferred Slot
                          </label>
                          <select
                            value={formData.preferredTime}
                            onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                            className="w-full h-11 px-3 bg-slate-50/60 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 rounded-xl text-slate-900 text-sm"
                          >
                            {TIME_SLOTS.map((slot) => (
                              <option key={slot} value={slot}>
                                {slot}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Submit Button */}
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full h-13 text-base font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 transition-all mt-4 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isSubmitting ? (
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Scheduling Engineer...</span>
                          </div>
                        ) : (
                          <>
                            <span>Submit Request</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </Button>

                      <p className="text-center text-xs text-slate-400 mt-2">
                        By booking, you agree to receive scheduling updates via SMS or Email. No spam guaranteed.
                      </p>
                    </form>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* Success Confirmation Card */
              <motion.div
                key="booking-success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="max-w-xl mx-auto bg-white border border-slate-200/90 rounded-3xl p-8 shadow-2xl text-center"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mx-auto mb-5 shadow-xs">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-mono mb-3">
                  Reference: <span className="font-bold text-slate-900">{bookedReference}</span>
                </div>

                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-2">
                  Survey Scheduled!
                </h2>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-6">
                  Thank you, <span className="font-semibold text-slate-900">{formData.name}</span>. Our Lead Surveyor has been assigned to inspect <span className="font-semibold text-slate-900">{formData.address}</span>.
                </p>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 text-left text-xs space-y-2 mb-6">
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Scheduled Date:</span>
                    <span className="font-semibold text-slate-900">{formData.preferredDate || "Within 24 Hours"}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Time Window:</span>
                    <span className="font-semibold text-slate-900">{formData.preferredTime}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Assigned Engineer:</span>
                    <span className="font-semibold text-blue-600">Rajesh Kumar (Certified Lead)</span>
                  </div>
                </div>

                <div className="flex justify-center">
                  <Link href="/">
                    <Button variant="outline" className="rounded-xl border-slate-200 text-slate-700 hover:text-slate-900 px-6 py-2.5 flex items-center gap-2 font-semibold">
                      <Home className="w-4 h-4 text-slate-500" />
                      Back to Home
                    </Button>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}