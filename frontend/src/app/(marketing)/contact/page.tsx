"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  ArrowLeft,
  Loader2,
  Headphones
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Header from "@/components/layout/Header";

export default function ContactPage() {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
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
          source: "Contact Page",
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
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 pt-28 pb-20">
        <div className="container mx-auto px-6 max-w-6xl">
          {/* Back Button */}
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          {/* Heading */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold mb-3 shadow-xs">
              <Headphones className="w-3.5 h-3.5 text-blue-600" />
              <span>ApnaSolar Customer &amp; Enterprise Support</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
              Get in Touch with <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Our Solar Team</span>
            </h1>
            <p className="text-slate-500 text-sm md:text-base mt-2">
              Have questions about solar panel sizing, subsidy processing, or enterprise plans? Our engineers are ready to assist.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Direct Contacts */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-7 rounded-[32px] border border-slate-200/90 shadow-sm space-y-6">
                <h3 className="font-extrabold text-slate-900 text-lg">Direct Reach</h3>

                <div className="space-y-4 text-xs">
                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-semibold text-slate-400 block uppercase text-[10px]">Phone / WhatsApp</span>
                      <a href="tel:+919876543210" className="font-bold text-slate-900 hover:text-blue-600 text-sm mt-0.5 block">
                        +91 98765 43210
                      </a>
                      <span className="text-slate-500 text-[11px]">Mon - Sat: 9:00 AM - 7:00 PM IST</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-semibold text-slate-400 block uppercase text-[10px]">Email Support</span>
                      <a href="mailto:support@apnasolar.in" className="font-bold text-slate-900 hover:text-blue-600 text-sm mt-0.5 block">
                        support@apnasolar.in
                      </a>
                      <span className="text-slate-500 text-[11px]">Enterprise &amp; Quotes: sales@apnasolar.in</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-semibold text-slate-400 block uppercase text-[10px]">Headquarters</span>
                      <span className="font-bold text-slate-900 block mt-0.5">
                        ApnaSolar Technologies Pvt. Ltd.
                      </span>
                      <span className="text-slate-500 text-[11px] leading-relaxed block mt-0.5">
                        Plot 104, Okhla Industrial Area Phase-III, New Delhi - 110020
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>MNRE Channel Partner &bull; ISO 9001:2015</span>
                </div>
              </div>

              {/* Quick links card */}
              <div className="p-6 rounded-[28px] bg-gradient-to-br from-slate-900 to-blue-950 text-white shadow-lg space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                  <Sparkles className="w-4 h-4" />
                  <span>Looking for instant numbers?</span>
                </div>
                <h4 className="font-extrabold text-base">Calculate Rooftop ROI in 30 Seconds</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Use our interactive rooftop solar estimator to see panel counts, bill savings, and subsidy eligibility instantly.
                </p>
                <div className="pt-2">
                  <Link href="/book-survey">
                    <Button className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2">
                      Open Free Estimator
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7 bg-white p-7 sm:p-9 rounded-[32px] border border-slate-200/90 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10">
                <h3 className="font-extrabold text-slate-900 text-xl mb-1">Send a Message</h3>
                <p className="text-xs text-slate-500 mb-6">Fill out your details below and our technical advisors will get back to you promptly.</p>

                {isSuccess ? (
                  <div className="py-12 text-center space-y-4 animate-in zoom-in-95 duration-200">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h4 className="text-2xl font-black text-slate-900">Message Successfully Sent!</h4>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                      Thank you, <strong>{formData.fullName}</strong>. Your query has been assigned to our customer team. We will call you on <strong>{formData.phone || formData.email}</strong> shortly.
                    </p>
                    <div className="pt-3">
                      <Button
                        onClick={() => {
                          setIsSuccess(false);
                          setFormData({
                            fullName: "",
                            email: "",
                            phone: "",
                            propertyType: "Residential Rooftop",
                            city: "",
                            message: ""
                          });
                        }}
                        className="rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5"
                      >
                        Send Another Query
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
                        <Input
                          type="text"
                          required
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          placeholder="e.g. Ramesh Chandra"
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
                          placeholder="ramesh@gmail.com"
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
                        <label className="text-xs font-bold text-slate-700 block mb-1">Installation / Inquiry Type</label>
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
                      <label className="text-xs font-bold text-slate-700 block mb-1">City / State</label>
                      <Input
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        placeholder="e.g. Gurugram, Haryana"
                        className="h-10 rounded-xl text-xs bg-slate-50/70 border-slate-200"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Your Message or Rooftop Specs</label>
                      <textarea
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Enter rooftop size, average monthly electricity bill (₹), or any questions..."
                        className="w-full p-3 rounded-xl bg-slate-50/70 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-blue-600" />
                        <span>Average response time: &lt; 2 hours</span>
                      </div>

                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-2.5 shadow-md shadow-blue-500/20 flex items-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Send Message</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}