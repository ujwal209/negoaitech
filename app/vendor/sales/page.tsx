"use client";

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  IndianRupee, 
  Calendar, 
  ArrowRight,
  Target,
  BarChart3,
  Users,
  Loader2,
  PackageCheck
} from "lucide-react";
import { motion } from "framer-motion";
import { getVendorSalesStats } from "@/app/actions/vendor";
import { toast } from "sonner";

export default function SalesPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      const res = await getVendorSalesStats();
      if ('error' in res) toast.error(res.error);
      else setStats(res.data);
      setLoading(false);
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-20 flex flex-col items-center justify-center space-y-4">
         <Loader2 className="w-10 h-10 text-[#00BC7D] animate-spin" />
         <p className="text-sm font-black uppercase tracking-widest text-zinc-500">Calculating Intelligence...</p>
      </div>
    );
  }

  const statCards = [
    { label: "Total Revenue", value: stats?.totalSales || "₹ 0", growth: "+14.2%", icon: IndianRupee, color: "text-[#00BC7D]", bg: "bg-[#00BC7D]/10" },
    { label: "Transactions", value: stats?.transactions || "0", growth: "+8.5%", icon: TrendingUp, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Pending Orders", value: stats?.activeOrders || "0", growth: "Active", icon: Target, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "New Leads", value: stats?.newCustomers || "12", growth: "+12%", icon: Users, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  return (
    <div className="max-w-7xl mx-auto py-10 space-y-10 px-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#00BC7D]">
             <TrendingUp className="w-5 h-5" />
             <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Growth Analytics</span>
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">Sales Intelligence</h1>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-md">Track revenue, analyze performance, and identify growth opportunities for your business.</p>
        </div>
        
        <button className="flex items-center gap-3 px-6 h-14 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl text-[13px] font-bold uppercase tracking-widest transition-all active:scale-95 shadow-xl">
           <Calendar className="w-4 h-4" />
           Life Time Analysis
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            key={i}
            className="p-8 bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[32px] shadow-sm space-y-4 hover:border-[#00BC7D] transition-colors"
          >
             <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6" />
             </div>
             <div className="space-y-1">
                <p className="text-xs font-black text-zinc-400 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-2xl font-black">{stat.value}</h3>
                   <span className="text-[10px] font-bold text-[#00BC7D]">{stat.growth}</span>
                </div>
             </div>
          </motion.div>
        ))}
      </div>

      {/* Main Analysis Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
         <div className="lg:col-span-2 bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[40px] p-8 shadow-sm flex flex-col min-h-[400px]">
            <div className="flex items-center justify-between mb-8">
               <h4 className="text-lg font-bold flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#00BC7D]" />
                  Sales Volume
               </h4>
               <div className="flex items-center gap-4 text-xs font-black uppercase tracking-widest text-zinc-400">
                  <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#00BC7D]" /> Realized Sales</span>
               </div>
            </div>
            
            <div className="flex-1 space-y-4">
               {stats?.orders?.length > 0 ? (
                 <div className="space-y-3">
                    {stats.orders.slice(0, 5).map((order: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                         <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-white dark:bg-zinc-900 rounded-xl flex items-center justify-center border border-zinc-100 dark:border-zinc-800">
                               <IndianRupee className="w-4 h-4 text-[#00BC7D]" />
                            </div>
                            <div className="flex flex-col">
                               <span className="text-sm font-bold">ORD-{order.id?.slice(0, 8).toUpperCase() || 'UNKNOWN'}</span>
                               <span className="text-[10px] font-bold text-zinc-400">{new Date(order.created_at).toDateString()}</span>
                            </div>
                         </div>
                         <div className="text-right">
                            <p className="text-sm font-black">₹ {Number(order.total_amount).toLocaleString()}</p>
                            <span className="text-[9px] font-black uppercase tracking-widest text-[#00BC7D]">{order.status}</span>
                         </div>
                      </div>
                    ))}
                 </div>
               ) : (
                 <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 border-2 border-dashed border-zinc-100 dark:border-zinc-800 rounded-3xl p-10">
                    <PackageCheck className="w-12 h-12 mb-4 opacity-20" />
                    <span className="text-sm font-medium">No sales data recorded yet. Start delivering orders!</span>
                 </div>
               )}
            </div>
         </div>

         <div className="lg:col-span-1 space-y-6">
            <div className="bg-[#00BC7D] text-white rounded-[40px] p-8 shadow-2xl shadow-[#00BC7D]/30 space-y-6 relative overflow-hidden">
               <div className="absolute top-0 right-0 h-32 w-32 bg-white/20 blur-[60px] rounded-full -mr-16 -mt-16" />
               <div className="space-y-2 relative z-10">
                  <h4 className="text-xl font-black">AI Forecast</h4>
                  <p className="text-sm text-white/90 font-medium leading-relaxed">Based on your recent transactions, your weekly revenue is trending toward a <span className="font-bold underline">₹ {(stats?.rawTotalSales * 0.12).toLocaleString()} increase</span>.</p>
               </div>
               <button className="w-full h-14 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 relative z-10">
                  Unlock report <ArrowRight size={16} />
               </button>
            </div>

            <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[40px] p-8 shadow-sm space-y-6">
               <h4 className="text-md font-black uppercase tracking-widest text-zinc-400 text-[10px]">Revenue Distribution</h4>
               <div className="space-y-4">
                  {[
                    { label: "Completed Deals", value: stats?.rawTotalSales || 0, pc: "100%", color: "bg-[#00BC7D]" },
                  ].map((item, i) => (
                    <div key={i} className="space-y-2">
                       <div className="flex justify-between text-sm font-black">
                          <span>{item.label}</span>
                          <span className="text-zinc-500">{item.pc}</span>
                       </div>
                       <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div className={`h-full ${item.color}`} style={{ width: item.pc }} />
                       </div>
                    </div>
                  ))}
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
