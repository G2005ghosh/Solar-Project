"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, Plus, ShoppingCart, Search, FileText, Package, 
  X, Calendar, IndianRupee, Trash2, CheckCircle2, Clock, Truck
} from "lucide-react";
import Link from "next/link";

interface PurchaseOrder {
  id: string;
  vendor: string;
  item: string;
  quantity?: string;
  amount: number;
  status: "Delivered" | "In Transit" | "Processing" | "Cancelled";
  date: string;
  expectedDate?: string;
  notes?: string;
}

const DEFAULT_ORDERS: PurchaseOrder[] = [
  { 
    id: "PO-2026-101", 
    vendor: "Waaree Energies", 
    item: "540W Monocrystalline Panels", 
    quantity: "120 Units",
    amount: 450000, 
    status: "Delivered", 
    date: "2026-10-01",
    expectedDate: "2026-10-01",
    notes: "Direct site delivery for Sector 8 project"
  },
  { 
    id: "PO-2026-102", 
    vendor: "Growatt India", 
    item: "10kW Grid-Tie Inverters", 
    quantity: "5 Units",
    amount: 125000, 
    status: "In Transit", 
    date: "2026-09-28",
    expectedDate: "2026-10-12",
    notes: "Shipped via Delhivery Express Cargo"
  },
  { 
    id: "PO-2026-103", 
    vendor: "Polycab Wires", 
    item: "DC Solar Cables 4sqmm", 
    quantity: "500 Meters",
    amount: 45000, 
    status: "Processing", 
    date: "2026-09-25",
    expectedDate: "2026-10-15",
    notes: "Pending final dispatch from warehouse"
  },
];

export default function VendorsPurchasesPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>(DEFAULT_ORDERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    vendor: "",
    item: "",
    quantity: "",
    amount: "",
    status: "Processing" as PurchaseOrder["status"],
    date: new Date().toISOString().split("T")[0],
    expectedDate: "",
    notes: ""
  });

  // Load from sessionStorage on mount
  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const saved = sessionStorage.getItem("apnasolar_purchase_orders");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setOrders(parsed);
            return;
          }
        }
        sessionStorage.setItem("apnasolar_purchase_orders", JSON.stringify(DEFAULT_ORDERS));
      } catch (err) {
        console.error("Failed to read purchase orders from sessionStorage", err);
      }
    });
  }, []);

  const persistOrders = (newList: PurchaseOrder[]) => {
    setOrders(newList);
    try {
      sessionStorage.setItem("apnasolar_purchase_orders", JSON.stringify(newList));
    } catch (err) {
      console.error("Failed to persist purchase orders", err);
    }
  };

  const handleOpenModal = () => {
    setFormData({
      vendor: "",
      item: "",
      quantity: "",
      amount: "",
      status: "Processing",
      date: new Date().toISOString().split("T")[0],
      expectedDate: "",
      notes: ""
    });
    setIsModalOpen(true);
  };

  const handleSaveOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vendor.trim() || !formData.item.trim() || !formData.amount) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const generatedId = `PO-2026-${Math.floor(100 + Math.random() * 900)}`;
      const newOrder: PurchaseOrder = {
        id: generatedId,
        vendor: formData.vendor.trim(),
        item: formData.item.trim(),
        quantity: formData.quantity.trim() || "1 Lot",
        amount: Math.abs(parseFloat(formData.amount)) || 0,
        status: formData.status,
        date: formData.date || new Date().toISOString().split("T")[0],
        expectedDate: formData.expectedDate || undefined,
        notes: formData.notes.trim() || undefined
      };

      const updated = [newOrder, ...orders];
      persistOrders(updated);

      setIsSubmitting(false);
      setIsModalOpen(false);
    }, 400);
  };

  const handleDeleteOrder = (id: string) => {
    const updated = orders.filter(o => o.id !== id);
    persistOrders(updated);
  };

  // Metrics computation
  const uniqueVendorsCount = new Set(orders.map(o => o.vendor.toLowerCase().trim())).size;
  const pendingDeliveriesCount = orders.filter(o => o.status === "In Transit" || o.status === "Processing").length;
  const totalSpend = orders.reduce((sum, o) => sum + o.amount, 0);

  // Filtered orders list
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.item.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.notes && order.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === "All" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 lg:p-8 font-sans max-w-[1400px] mx-auto min-h-screen space-y-6">
      
      {/* Back Navigation */}
      <Link 
        href="/business/finance-accounts" 
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#1C64F2] transition-colors group"
      >
        <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        Back to Finance
      </Link>

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden"
      >
        <div className="relative z-10">
          <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-2">SUPPLY CHAIN</div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">Vendors & Purchases</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
            Manage your suppliers, track purchase orders, and monitor equipment costs in real time.
          </p>
        </div>
        <div className="relative z-10">
          <button 
            onClick={handleOpenModal}
            className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1C64F2] hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-all transform hover:scale-105 active:scale-95"
          >
            <Plus className="w-5 h-5" /> New Purchase Order
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Active Suppliers */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Active Suppliers</div>
            <div className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white">{uniqueVendorsCount}</div>
            <div className="text-xs text-slate-500 mt-1">Unique supply partners</div>
          </div>
          <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 text-[#1C64F2] rounded-2xl flex items-center justify-center shrink-0">
            <ShoppingCart className="w-7 h-7" />
          </div>
        </motion.div>

        {/* Pending Deliveries */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Pending Deliveries</div>
            <div className="text-2xl lg:text-3xl font-extrabold text-amber-600 dark:text-amber-500">{pendingDeliveriesCount}</div>
            <div className="text-xs text-slate-500 mt-1">Orders in transit or processing</div>
          </div>
          <div className="w-14 h-14 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
            <Package className="w-7 h-7" />
          </div>
        </motion.div>

        {/* Total Spend */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.3 }} 
          className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Total Equipment Spend</div>
            <div className="text-2xl lg:text-3xl font-extrabold text-[#1C64F2]">
              ₹{totalSpend.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-500 mt-1">{orders.length} total purchase orders</div>
          </div>
          <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0">
            <FileText className="w-7 h-7" />
          </div>
        </motion.div>
      </div>

      {/* Table Area */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.3 }} 
        className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by vendor, item, PO number..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 font-medium text-slate-900 dark:text-white placeholder:text-slate-400 transition-all" 
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Delivered">Delivered</option>
              <option value="In Transit">In Transit</option>
              <option value="Processing">Processing</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 dark:bg-slate-800/40 text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">PO Number</th>
                <th className="px-6 py-4">Vendor</th>
                <th className="px-6 py-4">Equipment / Quantity</th>
                <th className="px-6 py-4">PO Date</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-[#1C64F2] flex items-center justify-center font-bold text-xs shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <span>{order.id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                      <div>{order.vendor}</div>
                      {order.notes && (
                        <div className="text-xs text-slate-400 font-normal truncate max-w-xs">{order.notes}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-700 dark:text-slate-300 text-sm">{order.item}</div>
                      {order.quantity && (
                        <div className="text-xs text-slate-400">{order.quantity}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                      <div>{order.date}</div>
                      {order.expectedDate && (
                        <div className="text-[11px] text-blue-600 dark:text-blue-400">Exp: {order.expectedDate}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-base text-slate-900 dark:text-white">
                      ₹{order.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full ${
                        order.status === 'Delivered' 
                          ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50' 
                          : order.status === 'In Transit'
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50'
                          : order.status === 'Processing'
                          ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50'
                          : 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50'
                      }`}>
                        {order.status === 'Delivered' && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {order.status === 'In Transit' && <Truck className="w-3.5 h-3.5" />}
                        {order.status === 'Processing' && <Clock className="w-3.5 h-3.5" />}
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDeleteOrder(order.id)}
                        title="Delete PO"
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-sm">
                    No purchase orders matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* New Purchase Order Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl w-full max-w-xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="p-6 sm:p-8">
                {/* Modal Header */}
                <div className="flex items-center justify-between pb-5 border-b border-slate-100 dark:border-slate-800 mb-6">
                  <div>
                    <div className="text-[10px] font-bold tracking-widest text-[#1C64F2] uppercase mb-1">PROCUREMENT</div>
                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      Create Purchase Order
                    </h2>
                  </div>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSaveOrder} className="space-y-4">
                  {/* Vendor / Supplier */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Supplier / Vendor <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="e.g. Waaree Energies or Growatt India"
                      value={formData.vendor}
                      onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium"
                    />
                  </div>

                  {/* Equipment Item Description */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Equipment / Materials <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="e.g. 540W Monocrystalline Panels or 10kW On-Grid Inverter"
                      value={formData.item}
                      onChange={(e) => setFormData({ ...formData, item: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium"
                    />
                  </div>

                  {/* Quantity & Amount */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Quantity / Units
                      </label>
                      <input 
                        type="text"
                        placeholder="e.g. 50 Panels / 200m"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Total Order Amount (₹) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          required
                          type="number"
                          placeholder="e.g. 450000"
                          min="1"
                          step="any"
                          value={formData.amount}
                          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Dates: PO Date & Expected Delivery */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        PO Date
                      </label>
                      <div className="relative">
                        <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input 
                          type="date"
                          value={formData.date}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium appearance-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Expected Delivery
                      </label>
                      <div className="relative">
                        <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input 
                          type="date"
                          value={formData.expectedDate}
                          onChange={(e) => setFormData({ ...formData, expectedDate: e.target.value })}
                          className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium appearance-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Initial Status */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Initial Status
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {(["Processing", "In Transit", "Delivered"] as const).map(statusChoice => (
                        <button
                          key={statusChoice}
                          type="button"
                          onClick={() => setFormData({ ...formData, status: statusChoice })}
                          className={`py-2.5 px-3 rounded-2xl text-xs font-bold border transition-all ${
                            formData.status === statusChoice
                              ? statusChoice === "Delivered"
                                ? "bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/20"
                                : statusChoice === "In Transit"
                                ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20"
                                : "bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20"
                              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                          }`}
                        >
                          {statusChoice}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Notes / Special Instructions */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Special Instructions / Site Destination
                    </label>
                    <textarea 
                      rows={2}
                      placeholder="e.g. Delivery directly to site for Project PRJ-002; contact site engineer..."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1C64F2]/50 text-slate-900 dark:text-white text-sm font-medium resize-none"
                    />
                  </div>

                  {/* Modal Footer Actions */}
                  <div className="pt-4 flex items-center gap-3">
                    <button 
                      type="button" 
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-3.5 rounded-full font-bold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="flex-1 py-3.5 rounded-full font-bold text-white bg-[#1C64F2] hover:bg-blue-700 shadow-lg shadow-blue-500/25 text-sm transition-all transform hover:scale-105 active:scale-95 disabled:opacity-75 disabled:hover:scale-100"
                    >
                      {isSubmitting ? "Generating PO..." : "Issue Purchase Order"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}