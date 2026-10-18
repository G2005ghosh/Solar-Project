"use client";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const STEPS = [
  { num: "01", title: "Tell us about your energy needs", desc: "Share your monthly bill and address." },
  { num: "02", title: "We analyze your property", desc: "Our AI maps your roof for optimal panel placement." },
  { num: "03", title: "Get your customized design", desc: "Review your detailed solar proposal." },
  { num: "04", title: "Professional installation", desc: "Our certified experts handle everything." },
  { num: "05", title: "Start generating clean energy", desc: "Watch your savings grow in real-time." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-slate-50/70 border-y border-slate-200/80 relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-100/40 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-4">
            Simple 5-Step Journey
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
            From Sunlight to <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Savings</span>
          </h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            Our seamless end-to-end solar installation process gets your system online in record time with zero hassle.
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          {STEPS.map((step, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="flex items-center gap-5 p-5 md:p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-blue-300 shadow-sm hover:shadow-md transition-all duration-300 group"
            >
              <div className="text-3xl md:text-4xl font-extrabold text-slate-300 group-hover:text-blue-500/40 transition-colors w-14 shrink-0 text-center select-none">
                {step.num}
              </div>
              <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300 text-blue-600 shadow-xs">
                <CheckCircle2 className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
                  {step.title}
                </h3>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
