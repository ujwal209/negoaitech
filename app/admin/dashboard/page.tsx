"use client";

import React, { useEffect, useState } from "react";
import { 
  Users, 
  DollarSign, 
  Clock, 
  MapPin, 
  ArrowUpRight, 
  ArrowDownRight,
  Plus,
  RefreshCcw,
  ExternalLink
} from "lucide-react";
import { motion } from "framer-motion";
import GrowthChart from "@/app/components/admin/GrowthChart";
import { getEcosystemStats, getNetworkGrowthData } from "@/app/actions/admin";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [growthData, setGrowthData] = useState<any>([]);

  useEffect(() => {
    async function loadData() {
      const [s, g] = await Promise.all([
        getEcosystemStats(),
        getNetworkGrowthData()
      ]);
      setStats(s);
      setGrowthData(g);
    }
    loadData();
  }, []);

  const metrics = [
    { label: "Total Users", value: stats?.totalUsers.toLocaleString() || "...", icon: Users, trend: "+12.5%", isUp: true },
    { label: "Total Revenue", value: stats ? `$${(stats.totalRevenue / 1000).toFixed(1)}K` : "...", icon: DollarSign, trend: "+8.2%", isUp: true },
    { label: "Pending Approvals", value: stats?.pendingCount.toString() || "...", icon: Clock, trend: "-2.4%", isUp: false },
    { label: "Active Nodes", value: stats?.activeNodes.toString() || "...", icon: MapPin, trend: "+4.1%", isUp: true },
  ];

  return (
    <div className="p-6 lg:p-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Admin Overview</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Real-time performance and ecosystem monitoring.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="h-10 px-4 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all flex items-center gap-2">
            <RefreshCcw size={16} className="text-zinc-400" />
            Refresh
          </button>
          <button className="h-10 px-4 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-xl text-sm font-semibold transition-all flex items-center gap-2 shadow-lg shadow-[#00BC7D]/20">
            <Plus size={16} />
            New Report
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-6 rounded-[32px] shadow-sm group hover:border-[#00BC7D]/40 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center text-zinc-500 group-hover:text-[#00BC7D] transition-colors">
                <metric.icon size={24} />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
                metric.isUp ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
              )}>
                {metric.isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {metric.trend}
              </div>
            </div>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">{metric.label}</p>
            <p className="text-3xl font-black mt-1 text-zinc-900 dark:text-white leading-none">{metric.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts & Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Growth Chart */}
        <div className="lg:col-span-2 backdrop-blur-xl bg-white/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-8 rounded-[40px] shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Network Growth</h3>
              <p className="text-zinc-500 text-sm">Monthly user acquisition across roles.</p>
            </div>
            <select className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#00BC7D]">
              <option>Last 7 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          <GrowthChart data={growthData} />
        </div>

        {/* Activity Feed placeholder or empty space */}
        <div className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-8 rounded-[40px] shadow-sm flex flex-col items-center justify-center text-center">
          <Clock className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mb-4" />
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Activity Pulse</h3>
          <p className="text-sm text-zinc-500 max-w-[200px]">Live transaction monitoring and system logs will appear here.</p>
        </div>
      </div>
    </div>
  );
}

// Utility function (re-declaring if needed, or import from lib/utils)
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
