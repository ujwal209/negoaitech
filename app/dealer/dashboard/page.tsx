"use client";

import React from "react";
import { motion } from "framer-motion";
import { Truck, ShoppingBag, Users, Zap, MapPin, Search } from "lucide-react";

export default function DealerDashboard() {
  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-[#050505] text-zinc-900 dark:text-white p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-[#00BC7D]/10 rounded-lg">
                <Truck className="w-6 h-6 text-[#00BC7D]" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Dealer Hub</h1>
            </div>
            <p className="text-zinc-500 dark:text-zinc-400">Streamline your procurement and manage your distribution network.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Find suppliers..." 
                className="pl-10 pr-4 h-12 w-64 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:border-[#00BC7D] transition-all"
              />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {[
            { label: 'Purchase Orders', value: '86', icon: ShoppingBag, color: 'blue' },
            { label: 'Network Size', value: '42', icon: Users, color: 'emerald' },
            { label: 'Efficiency Score', value: '98%', icon: Zap, color: 'amber' },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="backdrop-blur-xl bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-8 rounded-[40px] shadow-sm flex flex-col items-center text-center"
            >
              <div className="h-14 w-14 bg-[#00BC7D]/10 rounded-[20px] mb-6 flex items-center justify-center text-[#00BC7D]">
                <stat.icon className="w-7 h-7" />
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest mb-2">{stat.label}</p>
              <p className="text-4xl font-black">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Orders Section (Placeholder) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <h2 className="text-xl font-bold px-2">Pending Purchase Orders</h2>
            <div className="backdrop-blur-xl bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-[40px] p-10 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-6">
                 <ShoppingBag className="w-8 h-8 text-zinc-300" />
              </div>
              <p className="text-zinc-500 font-medium">All orders have been fulfilled.</p>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-bold px-2">Network Locations</h2>
            <div className="backdrop-blur-xl bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-[40px] p-4 h-64 relative overflow-hidden">
               <div className="absolute inset-0 bg-zinc-100 dark:bg-zinc-800/50 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="w-10 h-10 text-[#00BC7D] mx-auto mb-2" />
                    <p className="text-xs text-zinc-500 font-bold uppercase">Dynamic Map Component</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
