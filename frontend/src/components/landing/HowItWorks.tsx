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
    <section id="how-it-works" className="py-24 bg-gradient-to-b from-black/0 via-primary/5 to-black/0">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">From Sunlight to <span className="text-gradient">Savings</span></h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">Our seamless end-to-end installation process gets your system online in record time.</p>
        </div>

        <div className="max-w-4xl mx-auto">
          {STEPS.map((step, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-6 mb-8 group"
            >
              <div className="text-5xl font-bold text-white/10 group-hover:text-primary/50 transition-colors hidden md:block">
                {step.num}
              </div>
              <div className="w-12 h-12 rounded-full glass flex items-center justify-center shrink-0 border-primary/30 group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(100,50,255,0.5)] transition-all">
                <CheckCircle2 className="w-6 h-6 text-primary" />
              </div>
              <div className="glass p-6 rounded-2xl flex-1 hover:bg-white/60 transition-colors border-black/10">
                <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-slate-600">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
