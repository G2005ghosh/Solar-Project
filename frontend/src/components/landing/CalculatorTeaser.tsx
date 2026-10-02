"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Sun, Leaf, Battery, IndianRupee } from "lucide-react";

export default function CalculatorTeaser() {
  const [bill, setBill] = useState(150);
  
  // Fake simple calculations
  const recommendedKw = (bill / 30).toFixed(1);
  const yearlySavings = (bill * 12 * 0.9).toFixed(0);
  const trees = (parseFloat(recommendedKw) * 15).toFixed(0);

  return (
    <section id="calculator" className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Calculate Your <span className="text-gradient">Solar Savings</span></h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">Discover how much you can save by switching to clean energy today.</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Inputs */}
          <motion.div 
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass p-8 rounded-3xl"
          >
            <h3 className="text-2xl font-bold text-slate-900 mb-6">Your Property Details</h3>
            <div className="space-y-6">
              <div>
                <label className="text-slate-700 text-sm mb-2 block">Monthly Electricity Bill ($)</label>
                <input 
                  type="range" 
                  min="50" max="1000" step="10" 
                  value={bill}
                  onChange={(e) => setBill(parseInt(e.target.value))}
                  className="w-full h-2 bg-primary/20 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="text-3xl font-bold text-slate-900 mt-4">${bill}</div>
              </div>
              <div className="space-y-4 pt-4 border-t border-black/10">
                <div>
                  <label className="text-slate-700 text-sm mb-2 block">Zip / Postal Code</label>
                  <Input placeholder="Enter Zip Code" className="bg-white/50 border-black/10 text-slate-900" />
                </div>
                <div>
                  <label className="text-slate-700 text-sm mb-2 block">Roof Type</label>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 glass text-slate-900 hover:bg-primary/20 hover:text-slate-900 border-black/10">Sloped</Button>
                    <Button variant="outline" className="flex-1 glass text-slate-900 hover:bg-primary/20 hover:text-slate-900 border-black/10">Flat</Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Outputs */}
          <motion.div 
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col gap-6"
          >
            <div className="grid grid-cols-2 gap-6">
              <Card className="glass border-black/10 shadow-2xl bg-gradient-to-br from-white/5 to-transparent">
                <CardContent className="p-6 text-center">
                  <Sun className="w-8 h-8 text-yellow-400 mx-auto mb-3" />
                  <div className="text-sm text-slate-600 mb-1">Recommended Size</div>
                  <div className="text-3xl font-bold text-slate-900">{recommendedKw} kW</div>
                </CardContent>
              </Card>
              <Card className="glass border-black/10 shadow-2xl bg-gradient-to-br from-white/5 to-transparent">
                <CardContent className="p-6 text-center">
                  <IndianRupee className="w-8 h-8 text-green-400 mx-auto mb-3" />
                  <div className="text-sm text-slate-600 mb-1">Yearly Savings</div>
                  <div className="text-3xl font-bold text-slate-900">${yearlySavings}</div>
                </CardContent>
              </Card>
              <Card className="glass border-black/10 shadow-2xl bg-gradient-to-br from-white/5 to-transparent">
                <CardContent className="p-6 text-center">
                  <Leaf className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
                  <div className="text-sm text-slate-600 mb-1">Trees Equivalent</div>
                  <div className="text-3xl font-bold text-slate-900">{trees}</div>
                </CardContent>
              </Card>
              <Card className="glass border-black/10 shadow-2xl bg-gradient-to-br from-white/5 to-transparent">
                <CardContent className="p-6 text-center">
                  <Battery className="w-8 h-8 text-blue-400 mx-auto mb-3" />
                  <div className="text-sm text-slate-600 mb-1">Payback Period</div>
                  <div className="text-3xl font-bold text-slate-900">4.5 Yrs</div>
                </CardContent>
              </Card>
            </div>
            
            <Button size="lg" className="w-full rounded-2xl h-16 text-lg bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(100,50,255,0.3)] hover:scale-[1.02] transition-transform">
              Get My Detailed Quote
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
