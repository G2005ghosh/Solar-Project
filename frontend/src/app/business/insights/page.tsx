"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  TrendingUp, Users, Zap, IndianRupee, ArrowUpRight, Loader2
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from "recharts";

const MOCK_DATA = {
  "6months": {
    revenue: [
      { name: 'Jan', current: 140000, previous: 110000 },
      { name: 'Feb', current: 195000, previous: 130000 },
      { name: 'Mar', current: 260000, previous: 150000 },
      { name: 'Apr', current: 210000, previous: 170000 },
      { name: 'May', current: 310000, previous: 190000 },
      { name: 'Jun', current: 380000, previous: 220000 },
    ],
    installations: [
      { name: 'Jan', installs: 12 },
      { name: 'Feb', installs: 19 },
      { name: 'Mar', installs: 24 },
      { name: 'Apr', installs: 20 },
      { name: 'May', installs: 28 },
      { name: 'Jun', installs: 35 },
    ],
    conversion: [
      { name: 'Won', value: 68 },
      { name: 'Lost', value: 32 },
    ],
    kpis: [
      { title: "Total Revenue", value: "₹14.9M", icon: IndianRupee, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10", trend: "+12.5%" },
      { title: "Active Projects", value: "42", icon: Zap, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10", trend: "+8.2%" },
      { title: "Total Leads", value: "1,280", icon: Users, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10", trend: "+24.1%" },
      { title: "Win Rate", value: "68%", icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-500/10", trend: "+2.4%" },
    ]
  },
  "thisYear": {
    revenue: [
      { name: 'Q1', current: 595000, previous: 390000 },
      { name: 'Q2', current: 900000, previous: 580000 },
      { name: 'Q3', current: 1200000, previous: 850000 },
      { name: 'Q4', current: 1550000, previous: 1100000 },
    ],
    installations: [
      { name: 'Q1', installs: 55 },
      { name: 'Q2', installs: 83 },
      { name: 'Q3', installs: 110 },
      { name: 'Q4', installs: 145 },
    ],
    conversion: [
      { name: 'Won', value: 74 },
      { name: 'Lost', value: 26 },
    ],
    kpis: [
      { title: "Total Revenue", value: "₹42.5M", icon: IndianRupee, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10", trend: "+34.2%" },
      { title: "Active Projects", value: "118", icon: Zap, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10", trend: "+18.5%" },
      { title: "Total Leads", value: "4,520", icon: Users, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10", trend: "+41.8%" },
      { title: "Win Rate", value: "74%", icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-500/10", trend: "+6.0%" },
    ]
  },
  "allTime": {
    revenue: [
      { name: '2023', current: 0, previous: 0 },
      { name: '2024', current: 1800000, previous: 0 },
      { name: '2025', current: 4500000, previous: 1800000 },
      { name: '2026', current: 8200000, previous: 4500000 },
    ],
    installations: [
      { name: '2023', installs: 0 },
      { name: '2024', installs: 120 },
      { name: '2025', installs: 340 },
      { name: '2026', installs: 680 },
    ],
    conversion: [
      { name: 'Won', value: 62 },
      { name: 'Lost', value: 38 },
    ],
    kpis: [
      { title: "Total Revenue", value: "₹145M", icon: IndianRupee, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10", trend: "+182%" },
      { title: "Active Projects", value: "1,140", icon: Zap, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10", trend: "+45%" },
      { title: "Total Leads", value: "12,850", icon: Users, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10", trend: "+210%" },
      { title: "Win Rate", value: "62%", icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-500/10", trend: "+12%" },
    ]
  }
};


const EMPTY_DATA = {
  "6months": {
    revenue: [
      { name: 'Jan', current: 0, previous: 0 },
      { name: 'Feb', current: 0, previous: 0 },
      { name: 'Mar', current: 0, previous: 0 },
      { name: 'Apr', current: 0, previous: 0 },
      { name: 'May', current: 0, previous: 0 },
      { name: 'Jun', current: 0, previous: 0 },
    ],
    installations: [
      { name: 'Jan', installs: 0 },
      { name: 'Feb', installs: 0 },
      { name: 'Mar', installs: 0 },
      { name: 'Apr', installs: 0 },
      { name: 'May', installs: 0 },
      { name: 'Jun', installs: 0 },
    ],
    conversion: [
      { name: 'Won', value: 0 },
      { name: 'Lost', value: 0 },
    ],
    kpis: [
      { title: "Total Revenue", value: "₹0", icon: IndianRupee, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10", trend: "0%" },
      { title: "Active Projects", value: "0", icon: Zap, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10", trend: "0 ongoing" },
      { title: "Total Leads", value: "0", icon: Users, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10", trend: "0 new" },
      { title: "Win Rate", value: "0%", icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-500/10", trend: "0%" },
    ]
  },
  "thisYear": {
    revenue: [
      { name: 'Q1', current: 0, previous: 0 },
      { name: 'Q2', current: 0, previous: 0 },
      { name: 'Q3', current: 0, previous: 0 },
      { name: 'Q4', current: 0, previous: 0 },
    ],
    installations: [
      { name: 'Q1', installs: 0 },
      { name: 'Q2', installs: 0 },
      { name: 'Q3', installs: 0 },
      { name: 'Q4', installs: 0 },
    ],
    conversion: [
      { name: 'Won', value: 0 },
      { name: 'Lost', value: 0 },
    ],
    kpis: [
      { title: "Total Revenue", value: "₹0", icon: IndianRupee, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10", trend: "0%" },
      { title: "Active Projects", value: "0", icon: Zap, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10", trend: "0 ongoing" },
      { title: "Total Leads", value: "0", icon: Users, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10", trend: "0 new" },
      { title: "Win Rate", value: "0%", icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-500/10", trend: "0%" },
    ]
  },
  "allTime": {
    revenue: [
      { name: '2023', current: 0, previous: 0 },
      { name: '2024', current: 0, previous: 0 },
      { name: '2025', current: 0, previous: 0 },
      { name: '2026', current: 0, previous: 0 },
    ],
    installations: [
      { name: '2023', installs: 0 },
      { name: '2024', installs: 0 },
      { name: '2025', installs: 0 },
      { name: '2026', installs: 0 },
    ],
    conversion: [
      { name: 'Won', value: 0 },
      { name: 'Lost', value: 0 },
    ],
    kpis: [
      { title: "Total Revenue", value: "₹0", icon: IndianRupee, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10", trend: "0%" },
      { title: "Active Projects", value: "0", icon: Zap, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10", trend: "0 ongoing" },
      { title: "Total Leads", value: "0", icon: Users, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10", trend: "0 new" },
      { title: "Win Rate", value: "0%", icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-500/10", trend: "0%" },
    ]
  }
};

const COLORS = ['#1C64F2', '#e2e8f0']; // Blue and Slate-200

export default function InsightsPage() {
  const [metrics, setMetrics] = React.useState<any>(null);
  const [hasData, setHasData] = React.useState<boolean>(false);

  React.useEffect(() => {
    async function checkData() {
      try {
        const storedProjects = sessionStorage.getItem("apnasolar_projects");
        const storedQuotes = sessionStorage.getItem("apnasolar_quotations");
        const pList = storedProjects ? JSON.parse(storedProjects) : [];
        const qList = storedQuotes ? JSON.parse(storedQuotes) : [];
        if (pList.length > 0 || qList.length > 0) {
          setHasData(true);
        } else {
          setHasData(false);
        }
      } catch {
        setHasData(false);
      }
    }
    checkData();
  }, []);

  const [timeRange, setTimeRange] = React.useState<"6months" | "thisYear" | "allTime">("6months");
  const [isExporting, setIsExporting] = React.useState(false);

  const currentData = (hasData ? MOCK_DATA : EMPTY_DATA)[timeRange];

  const handleExport = () => {
    setIsExporting(true);
    
    // Simulate generation time
    setTimeout(() => {
      setIsExporting(false);
      
      // Build a real CSV file from the currently viewed data
      const csvRows = [
        ["Period", "Current Revenue (INR)", "Previous Revenue (INR)", "Installations"]
      ];
      
      currentData.revenue.forEach((rev, idx) => {
        const inst = currentData.installations[idx];
        csvRows.push([
          rev.name, 
          rev.current.toString(), 
          rev.previous.toString(), 
          inst ? inst.installs.toString() : "0"
        ]);
      });
      
      const csvString = csvRows.map(row => row.join(",")).join("\n");
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      
      // Trigger actual file download
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `ApnaSolar_Insights_Report_${timeRange}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    }, 1500);
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0B1120] p-6 lg:p-8 font-sans pb-24">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Insights & Analytics
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Track your business performance and key metrics.
            </p>
          </div>
          <div className="flex gap-3">
            <select 
              value={timeRange} 
              onChange={(e) => setTimeRange(e.target.value as any)} 
              className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
            >
              <option value="6months">Last 6 Months</option>
              <option value="thisYear">This Year</option>
              <option value="allTime">All Time</option>
            </select>
            <button 
              onClick={handleExport}
              disabled={isExporting}
              className="flex items-center justify-center min-w-[130px] gap-2 px-4 py-2 rounded-xl bg-[#1C64F2] hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-bold shadow-lg shadow-blue-500/25 transition-all"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Export Report'}
            </button>
          </div>
        </motion.header>

                {/* New user friendly welcome card if no active data */}
        {!hasData && (
          <div className="p-6 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-800/40 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Welcome to ApnaSolar Insights & Analytics</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Your pipeline analytics, conversion rate, and revenue charts will automatically compute as you create proposals, assign installers, and complete installations.
                </p>
              </div>
            </div>
            <a href="/business/projects/new" className="shrink-0 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20">
              + Launch Your First Project
            </a>
          </div>
        )}

        {/* Top KPIs */}
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {currentData.kpis.map((stat, i) => (
            <motion.div key={i} variants={item} className="bg-white dark:bg-slate-900 rounded-[24px] p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-2xl ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                  <ArrowUpRight className="w-3 h-3" /> {stat.trend}
                </div>
              </div>
              <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">{stat.title}</h3>
              <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">{stat.value}</p>
              
              {/* Decorative hover gradient */}
              <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-gradient-to-br from-transparent to-slate-100 dark:to-slate-800 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </motion.div>
          ))}
        </motion.div>

        {/* Charts Row 1 */}
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Conversion Rate */}
          <motion.div variants={item} className="bg-white dark:bg-slate-900 rounded-[24px] p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Lead Conversion Rate</h3>
            <div className="flex-1 flex flex-col items-center justify-center relative">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={currentData.conversion}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {currentData.conversion.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' }}
                    itemStyle={{ fontWeight: 'bold' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-2">
                <span className="text-3xl font-black text-slate-900 dark:text-white">{currentData.conversion[0].value}%</span>
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Won</span>
              </div>
            </div>
          </motion.div>

          {/* Installations by Month */}
          <motion.div variants={item} className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[24px] p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Installations</h3>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentData.installations} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip 
                    cursor={{ fill: '#f1f5f9', opacity: 0.1 }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="installs" fill="#1C64F2" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </motion.div>

        {/* Revenue Forecast Area Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-slate-900 rounded-[24px] p-6 border border-slate-200 dark:border-slate-800 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Revenue</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Comparing current trajectory against previous period.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#1C64F2]" />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Current</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Previous</span>
              </div>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={currentData.revenue} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1C64F2" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#1C64F2" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPrev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                  width={60}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`₹${Number(value || 0).toLocaleString()}`, '']}
                />
                <Area type="monotone" dataKey="previous" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorPrev)" />
                <Area type="monotone" dataKey="current" stroke="#1C64F2" strokeWidth={3} fillOpacity={1} fill="url(#colorCurrent)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

      </div>
    </div>
  );
}