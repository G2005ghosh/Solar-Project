"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, Package, DollarSign, ArrowLeft, MoreHorizontal, Sun, Battery, Settings, Zap } from "lucide-react";
import Link from "next/link";

const INVENTORY = [
  { id: "SKU-P400", name: "Monocrystalline PERC (400W)", category: "Solar Panels", cost: 180, price: 250, margin: "28%" },
  { id: "SKU-I10K", name: "String Inverter 10kW", category: "Inverters", cost: 1200, price: 1600, margin: "25%" },
  { id: "SKU-B10K", name: "Lithium-ion Battery 10kWh", category: "Storage", cost: 4500, price: 5800, margin: "22%" },
  { id: "SKU-M001", name: "Standard Roof Mounting Kit", category: "Hardware", cost: 35, price: 50, margin: "30%" },
  { id: "SKU-L001", name: "Installation Labor (per kW)", category: "Labor & Services", cost: 150, price: 250, margin: "40%" },
];

export default function PriceListPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = ["All", "Solar Panels", "Inverters", "Storage", "Hardware", "Labor & Services"];

  const filteredInventory = INVENTORY.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <Link href="/business/quotations" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Quotations
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
              Price List & Catalog
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Manage your hardware costs, selling prices, and standard margins.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105">
            <Plus className="w-4 h-4" /> Add New Item
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 rounded-[32px] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
        >
          {/* Toolbar */}
          <div className="p-6 md:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                    activeCategory === cat 
                      ? "bg-blue-50 dark:bg-blue-900/30 text-[#1C64F2]" 
                      : "bg-transparent text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            
            <div className="relative w-full md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by SKU or name..." 
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white font-medium"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold">
                  <th className="px-8 py-5">SKU / ITEM NAME</th>
                  <th className="px-6 py-5">CATEGORY</th>
                  <th className="px-6 py-5">UNIT COST</th>
                  <th className="px-6 py-5">SELLING PRICE</th>
                  <th className="px-6 py-5">MARGIN</th>
                  <th className="px-8 py-5 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {filteredInventory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] flex items-center justify-center">
                          {item.category === "Solar Panels" ? <Sun className="w-5 h-5" /> : 
                           item.category === "Inverters" ? <Zap className="w-5 h-5" /> : 
                           item.category === "Storage" ? <Battery className="w-5 h-5" /> : 
                           item.category === "Labor & Services" ? <Settings className="w-5 h-5" /> :
                           <Package className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white text-sm">{item.name}</div>
                          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">{item.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-5 font-semibold text-slate-600 dark:text-slate-400">${item.cost.toLocaleString()}</td>
                    <td className="px-6 py-5 font-bold text-slate-900 dark:text-white">${item.price.toLocaleString()}</td>
                    <td className="px-6 py-5 font-bold text-emerald-600 dark:text-emerald-400">{item.margin}</td>
                    <td className="px-8 py-5 text-right">
                      <button className="p-2 text-slate-400 hover:text-[#1C64F2] hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                        <MoreHorizontal className="w-5 h-5" strokeWidth={2.5} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}