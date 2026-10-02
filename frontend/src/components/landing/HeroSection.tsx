"use client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronDown, Sparkles } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background Image with Parallax zoom effect */}
      <motion.div 
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute inset-0 z-0"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/50 to-white z-10" />
        <img 
          src="https://images.unsplash.com/photo-1509391366360-12005a312ba7?q=80&w=2070&auto=format&fit=crop" 
          alt="Solar Panels at Sunset" 
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Hero Content */}
      <div className="relative z-20 container mx-auto px-4 text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6 text-sm font-medium text-slate-800"
        >
          <Sparkles className="w-4 h-4 text-primary" />
          <span>The Next Generation of Clean Energy</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 max-w-4xl mb-6 leading-tight"
        >
          Power Your Future With <br className="hidden md:block"/>
          <span className="text-gradient">Clean Energy</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-lg md:text-xl text-slate-700 max-w-2xl mb-10"
        >
          Smart solar solutions designed to reduce your electricity costs and build a sustainable future. Tesla-level engineering for your home.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex flex-col sm:flex-row gap-4 w-full justify-center"
        >
          <Link href="/book-survey">
            <Button size="lg" className="rounded-full h-14 px-8 text-lg bg-primary hover:bg-primary/90 text-white shadow-[0_0_30px_rgba(100,50,255,0.4)] hover:scale-105 transition-all w-full sm:w-auto">
              Get Your Solar Quote
            </Button>
          </Link>
          <Link href="#calculator">
            <Button size="lg" variant="outline" className="rounded-full h-14 px-8 text-lg glass text-slate-900 hover:bg-black/5 w-full sm:w-auto">
              Explore Solar
            </Button>
          </Link>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-10 flex flex-col items-center gap-2 text-slate-500 animate-bounce cursor-pointer"
        >
          <span className="text-xs uppercase tracking-widest font-semibold">Scroll to explore</span>
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </div>
    </section>
  );
}
