"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Plus, 
  Package, 
  ArrowLeft, 
  MoreHorizontal, 
  Sun, 
  Battery, 
  Settings, 
  Zap, 
  X, 
  Trash2, 
  Edit3, 
  Check, 
  AlertCircle 
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export interface InventoryItem {
  id: string;
  name: string;
  category: "Solar Panels" | "Inverters" | "Storage" | "Hardware" | "Labor & Services";
  cost: number;
  price: number;
  margin: string;
}

const DEFAULT_INVENTORY: InventoryItem[] = [
  { id: "SKU-P400", name: "Monocrystalline PERC (400W)", category: "Solar Panels", cost: 180, price: 250, margin: "28%" },
  { id: "SKU-I10K", name: "String Inverter 10kW", category: "Inverters", cost: 1200, price: 1600, margin: "25%" },
  { id: "SKU-B10K", name: "Lithium-ion Battery 10kWh", category: "Storage", cost: 4500, price: 5800, margin: "22%" },
  { id: "SKU-M001", name: "Standard Roof Mounting Kit", category: "Hardware", cost: 35, price: 50, margin: "30%" },
  { id: "SKU-L001", name: "Installation Labor (per kW)", category: "Labor & Services", cost: 150, price: 250, margin: "40%" },
];

const CATEGORIES = ["All", "Solar Panels", "Inverters", "Storage", "Hardware", "Labor & Services"] as const;

export default function PriceListPage() {
  const [items, setItems] = useState<InventoryItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem("apnasolar_inventory_catalog");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch {}
    }
    return DEFAULT_INVENTORY;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [activeActionMenuId, setActiveActionMenuId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    sku: "",
    name: "",
    category: "Solar Panels" as InventoryItem["category"],
    cost: "",
    price: "",
  });
  const [formError, setFormError] = useState("");

  // Save changes to sessionStorage
  const saveItems = (updated: InventoryItem[]) => {
    setItems(updated);
    try {
      sessionStorage.setItem("apnasolar_inventory_catalog", JSON.stringify(updated));
    } catch {}
  };

  const calculateMargin = (cost: number, price: number): string => {
    if (price <= 0 || cost < 0) return "0%";
    const margin = ((price - cost) / price) * 100;
    return `${Math.round(margin)}%`;
  };

  const handleOpenAdd = () => {
    setEditingItemId(null);
    setFormData({
      sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      name: "",
      category: "Solar Panels",
      cost: "",
      price: "",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: InventoryItem) => {
    setEditingItemId(item.id);
    setFormData({
      sku: item.id,
      name: item.name,
      category: item.category,
      cost: item.cost.toString(),
      price: item.price.toString(),
    });
    setFormError("");
    setActiveActionMenuId(null);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const updated = items.filter((i) => i.id !== id);
    saveItems(updated);
    setActiveActionMenuId(null);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError("Item name is required.");
      return;
    }
    const costNum = parseFloat(formData.cost);
    const priceNum = parseFloat(formData.price);

    if (isNaN(costNum) || costNum < 0) {
      setFormError("Please enter a valid unit cost.");
      return;
    }
    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError("Please enter a valid selling price.");
      return;
    }

    const calculatedMargin = calculateMargin(costNum, priceNum);

    if (editingItemId) {
      // Editing existing item
      const updated = items.map((item) =>
        item.id === editingItemId
          ? {
              ...item,
              id: formData.sku.trim() || item.id,
              name: formData.name.trim(),
              category: formData.category,
              cost: costNum,
              price: priceNum,
              margin: calculatedMargin,
            }
          : item
      );
      saveItems(updated);
    } else {
      // Adding new item
      const newItem: InventoryItem = {
        id: formData.sku.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        name: formData.name.trim(),
        category: formData.category,
        cost: costNum,
        price: priceNum,
        margin: calculatedMargin,
      };
      saveItems([newItem, ...items]);
    }

    setIsModalOpen(false);
  };

  const filteredInventory = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Solar Panels":
        return <Sun className="w-5 h-5 text-amber-500" />;
      case "Inverters":
        return <Zap className="w-5 h-5 text-blue-500" />;
      case "Storage":
        return <Battery className="w-5 h-5 text-emerald-500" />;
      case "Labor & Services":
        return <Settings className="w-5 h-5 text-purple-500" />;
      default:
        return <Package className="w-5 h-5 text-indigo-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <Link
          href="/business/quotations"
          className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Quotations
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tight">
              Price List &amp; Catalog
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
              Manage your hardware costs, selling prices, and standard margins.
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition-all transform hover:scale-105 active:scale-95"
          >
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
              {CATEGORIES.map((cat) => (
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
                {filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-8 py-16 text-center text-slate-400">
                      <Package className="w-10 h-10 mx-auto mb-3 text-slate-300 stroke-[1.5]" />
                      <p className="font-semibold text-base text-slate-700">No items found</p>
                      <p className="text-xs text-slate-400 mt-1">Try adjusting your search or add a new catalog item.</p>
                      <Button
                        onClick={handleOpenAdd}
                        className="mt-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" /> Add Item Now
                      </Button>
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors group"
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            {getCategoryIcon(item.category)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white text-sm">
                              {item.name}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                              {item.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-6 py-5 font-semibold text-slate-600 dark:text-slate-400">
                        ${item.cost.toLocaleString()}
                      </td>
                      <td className="px-6 py-5 font-bold text-slate-900 dark:text-white">
                        ${item.price.toLocaleString()}
                      </td>
                      <td className="px-6 py-5 font-bold text-emerald-600 dark:text-emerald-400">
                        {item.margin}
                      </td>
                      <td className="px-8 py-5 text-right relative">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveActionMenuId(activeActionMenuId === item.id ? null : item.id)
                          }
                          className="p-2 text-slate-400 hover:text-[#1C64F2] hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        >
                          <MoreHorizontal className="w-5 h-5" strokeWidth={2.5} />
                        </button>

                        {/* Dropdown Action Menu */}
                        {activeActionMenuId === item.id && (
                          <>
                            <div
                              className="fixed inset-0 z-20"
                              onClick={() => setActiveActionMenuId(null)}
                            />
                            <div className="absolute right-8 top-14 w-36 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-1.5 z-30 text-left animate-in fade-in zoom-in-95 duration-100">
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(item)}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-blue-500" />
                                <span>Edit item</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(item.id)}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      {/* Add / Edit Item Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden z-10 p-6 sm:p-8"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">
                      {editingItemId ? "Edit Catalog Item" : "Add New Catalog Item"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {editingItemId ? "Update pricing and category details" : "Add solar equipment or service to your price list"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {formError && (
                <div className="mt-4 p-3 rounded-2xl bg-rose-50 border border-rose-200/60 flex items-center gap-2 text-xs font-semibold text-rose-600">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitForm} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      SKU Code
                    </label>
                    <input
                      type="text"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      placeholder="e.g. SKU-P400"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          category: e.target.value as InventoryItem["category"],
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                    >
                      <option value="Solar Panels">Solar Panels</option>
                      <option value="Inverters">Inverters</option>
                      <option value="Storage">Storage</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Labor & Services">Labor &amp; Services</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Item / Hardware Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Bifacial 550W Tier-1 Module"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Unit Cost ($) *
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                      placeholder="0.00"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Selling Price ($) *
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="0.00"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {formData.cost && formData.price && !isNaN(parseFloat(formData.cost)) && !isNaN(parseFloat(formData.price)) && (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800 rounded-xl flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                      Calculated Margin:
                    </span>
                    <span className="font-black text-emerald-700 dark:text-emerald-400 text-sm">
                      {calculateMargin(parseFloat(formData.cost), parseFloat(formData.price))}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-full text-xs font-bold text-slate-500"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-full text-xs font-bold px-6 shadow-md shadow-blue-500/20"
                  >
                    <Check className="w-3.5 h-3.5 mr-1.5" />
                    {editingItemId ? "Save Changes" : "Create Item"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}