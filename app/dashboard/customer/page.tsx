"use client";

import React, { useState, useEffect } from "react";
import { 
  ShoppingBag, 
  MessageSquare, 
  Search, 
  Star, 
  Clock, 
  ChevronRight, 
  Tag,
  TrendingUp,
  Package,
  Zap
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getCustomerDashboardStats, getRecentCustomerOrders, getCustomerNegotiations } from "@/app/actions/customer";
import { toast } from "sonner";

export default function CustomerDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [negotiations, setNegotiations] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [statsRes, ordersRes, negoRes] = await Promise.all([
        getCustomerDashboardStats(),
        getRecentCustomerOrders(),
        getCustomerNegotiations()
      ]);

      if ('error' in statsRes) toast.error(statsRes.error);
      else setStats(statsRes);

      if ('error' in ordersRes) toast.error(ordersRes.error);
      else setOrders(ordersRes.data || []);

      if ('error' in negoRes) toast.error(negoRes.error);
      else setNegotiations(negoRes.data || []);

      setLoading(false);
    };
    fetchData();
  }, []);

  const statsItems = [
    { label: "Active Orders", value: stats?.activeOrders || "0", icon: ShoppingBag, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Negotiations", value: stats?.activeNegos || "0", icon: MessageSquare, color: "text-[#00BC7D]", bg: "bg-[#00BC7D]/10" },
    { label: "Savings", value: `₹ ${stats?.totalSavings?.toLocaleString() || "0"}`, icon: Tag, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Wishlist", value: stats?.wishlistCount || "0", icon: Star, color: "text-purple-500", bg: "bg-purple-500/10" },
  ];

  if (loading) {
    return (
      <div className="p-6 lg:p-10 space-y-8 animate-pulse">
        <div className="h-20 bg-zinc-100 dark:bg-zinc-900 rounded-3xl w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-zinc-100 dark:bg-zinc-900 rounded-3xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-96 bg-zinc-100 dark:bg-zinc-900 rounded-3xl" />
          <div className="h-96 bg-zinc-100 dark:bg-zinc-900 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 space-y-10 pb-20">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">
            Welcome back, <span className="text-[#00BC7D]">Explorer</span>
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium">
            Here's what's happening with your deals and deliveries today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/customer/marketplace" className="h-12 px-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl font-semibold text-sm transition-all hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-2 shadow-sm active:scale-95">
            <Search className="w-4 h-4 text-[#00BC7D]" />
            Find Products
          </Link>
          <Link href="/dashboard/customer/marketplace" className="h-12 px-6 bg-[#00BC7D] text-white rounded-2xl font-semibold text-sm transition-all hover:bg-[#00A86F] shadow-lg shadow-[#00BC7D]/20 active:scale-95 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            New Nego
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsItems.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="p-6 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800/50 rounded-[32px] shadow-sm hover:shadow-md transition-all group cursor-default"
          >
            <div className={cn("inline-flex p-3 rounded-2xl mb-4 group-hover:scale-110 transition-transform", stat.bg)}>
              <stat.icon className={cn("w-5 h-5", stat.color)} />
            </div>
            <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
              {stat.label}
            </p>
            <h3 className="text-2xl font-black text-zinc-900 dark:text-white">
              {stat.value}
            </h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Recent Orders */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold flex items-center gap-3">
              <Clock className="w-5 h-5 text-[#00BC7D]" />
              Recent Orders
            </h2>
            <Link href="/dashboard/customer/orders" className="text-sm font-bold text-[#00BC7D] hover:underline">
              View All
            </Link>
          </div>
          
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="p-10 text-center bg-white dark:bg-zinc-900/50 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-[28px]">
                <Package className="w-8 h-8 mx-auto mb-3 text-zinc-300" />
                <p className="text-sm text-zinc-500 font-medium">No recent orders found.</p>
              </div>
            ) : orders.map((order, idx) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + (idx * 0.1) }}
                className="p-5 bg-white dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 rounded-[28px] hover:border-[#00BC7D]/30 transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center border border-zinc-100 dark:border-zinc-700">
                    <Package className="w-6 h-6 text-zinc-400 group-hover:text-[#00BC7D] transition-colors" />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900 dark:text-white">{order.vendor?.business_name || "Unknown Vendor"}</h4>
                    <p className="text-xs font-semibold text-zinc-500">{order.items?.length || 0} items • {new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <p className="font-black text-[#00BC7D]">₹ {order.total_amount?.toLocaleString()}</p>
                  <span className={cn(
                    "mt-1 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter",
                    order.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'
                  )}>
                    {order.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Ongoing Negotiations */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-[#00BC7D]" />
              Live Negotiations
            </h2>
            <Link href="/dashboard/customer/negotiations" className="text-sm font-bold text-[#00BC7D] hover:underline">
              Active Dashboard
            </Link>
          </div>

          <div className="space-y-4">
            {negotiations.length === 0 ? (
              <div className="p-10 text-center bg-zinc-900 border border-zinc-800 rounded-[28px]">
                <MessageSquare className="w-8 h-8 mx-auto mb-3 text-zinc-700" />
                <p className="text-sm text-zinc-500 font-medium">No live negotiations.</p>
              </div>
            ) : negotiations.slice(0, 2).map((nego, idx) => (
              <motion.div
                key={nego.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + (idx * 0.1) }}
                className="p-5 bg-zinc-900 dark:bg-[#0A0A0A] border border-zinc-800 rounded-[28px] text-white flex flex-col gap-4 relative overflow-hidden group"
              >
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="px-3 py-1 bg-[#00BC7D] rounded-full text-[10px] font-black uppercase tracking-wider">
                      {nego.id.slice(0, 7)}
                    </div>
                    <span className="text-zinc-400 font-bold text-xs">{nego.vendor?.business_name}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:translate-x-1 transition-transform" />
                </div>
                
                <div className="relative z-10">
                  <h4 className="text-lg font-black group-hover:text-[#00BC7D] transition-colors">{nego.product?.name}</h4>
                  <p className="text-emerald-400 font-black text-sm mt-1">₹ {nego.proposed_price?.toLocaleString()} Proposed</p>
                </div>

                <div className="pt-4 border-t border-zinc-800 flex items-center justify-between relative z-10">
                   <div className="flex items-center gap-2">
                     <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                     <span className="text-[10px] font-bold text-zinc-400">{nego.status}</span>
                   </div>
                   <Link href="/dashboard/customer/negotiations" className="text-[10px] font-black text-[#00BC7D] uppercase tracking-widest hover:text-white transition-colors">
                     Respond Now
                   </Link>
                </div>

                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#00BC7D]/20 to-transparent rounded-full -mr-16 -mt-16 blur-2xl opacity-50" />
              </motion.div>
            ))}
          </div>

          {/* AI Tip Box */}
          <div className="p-6 bg-[#00BC7D]/5 border border-[#00BC7D]/20 rounded-[32px] flex items-start gap-4">
             <div className="p-2 bg-[#00BC7D] rounded-2xl shrink-0">
               <Star className="w-4 h-4 text-white" />
             </div>
             <div>
               <h5 className="font-bold text-zinc-900 dark:text-white text-sm">Smart Nego Tip</h5>
               <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mt-1">
                 Our AI analyzed market trends. Bundling similar products from a single vendor typically results in an extra <span className="text-[#00BC7D] font-bold">5-8%</span> savings!
               </p>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}
