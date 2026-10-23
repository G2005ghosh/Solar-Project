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
          <span className="text-xl font-bold tracking-tight text-slate-900">ApnaSolar</span>
        </Link>
        
        <nav className="hidden md:flex gap-8 items-center text-sm font-medium text-slate-700">
          <Link href="#solutions" className="hover:text-blue-600 transition-colors">Solutions</Link>
          <Link href="#how-it-works" className="hover:text-blue-600 transition-colors">How It Works</Link>
          <Link href="#projects" className="hover:text-blue-600 transition-colors">Projects</Link>
          <Link href="#pricing" className="hover:text-blue-600 transition-colors">Pricing</Link>
          <Link href="#about" className="hover:text-blue-600 transition-colors">About</Link>
        </nav>

        <div className="hidden md:flex gap-4 items-center">
          <Link href="/login">
            <Button variant="ghost" className="text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 rounded-full font-medium">Login</Button>
          </Link>
          <Link href="/book-survey">
            <Button className="rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 font-medium">Get Quote</Button>
          </Link>
        </div>

        <button className="md:hidden text-slate-900 p-2 rounded-lg hover:bg-slate-100" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle Menu">
          {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenu && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-white/95 backdrop-blur-xl border-b border-slate-200 px-6 py-5 shadow-xl"
        >
          <div className="flex flex-col gap-4 text-base font-medium text-slate-700">
            <Link href="#solutions" onClick={() => setMobileMenu(false)} className="hover:text-blue-600 py-1">Solutions</Link>
            <Link href="#how-it-works" onClick={() => setMobileMenu(false)} className="hover:text-blue-600 py-1">How It Works</Link>
            <Link href="#projects" onClick={() => setMobileMenu(false)} className="hover:text-blue-600 py-1">Projects</Link>
            <Link href="#pricing" onClick={() => setMobileMenu(false)} className="hover:text-blue-600 py-1">Pricing</Link>
            <Link href="#about" onClick={() => setMobileMenu(false)} className="hover:text-blue-600 py-1">About</Link>
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
              <Link href="/login" onClick={() => setMobileMenu(false)}>
                <Button variant="outline" className="w-full justify-center rounded-xl border-slate-200 text-slate-700">Login</Button>
              </Link>
              <Link href="/book-survey" onClick={() => setMobileMenu(false)}>
                <Button className="w-full justify-center rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20">Get Quote</Button>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}
