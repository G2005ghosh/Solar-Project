"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sun, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? "glass py-3" : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-6 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 group">
          <Sun className="w-8 h-8 text-primary group-hover:rotate-180 transition-transform duration-700" />
          <span className="text-xl font-bold tracking-tight text-slate-900">SolarX</span>
        </Link>
        
        <nav className="hidden md:flex gap-8 items-center text-sm font-medium text-slate-700">
          <Link href="#solutions" className="hover:text-slate-900 transition-colors">Solutions</Link>
          <Link href="#how-it-works" className="hover:text-slate-900 transition-colors">How It Works</Link>
          <Link href="#projects" className="hover:text-slate-900 transition-colors">Projects</Link>
          <Link href="#about" className="hover:text-slate-900 transition-colors">About</Link>
        </nav>

        <div className="hidden md:flex gap-4 items-center">
          <Link href="/login">
            <Button variant="ghost" className="text-slate-900 hover:bg-black/5 hover:text-slate-900 rounded-full">Login</Button>
          </Link>
          <Link href="/book-survey">
            <Button className="rounded-full bg-primary hover:bg-primary/90 text-white shadow-[0_0_15px_rgba(100,50,255,0.5)]">Get Quote</Button>
          </Link>
        </div>

        <button className="md:hidden text-slate-900" onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </div>
    </motion.header>
  );
}
