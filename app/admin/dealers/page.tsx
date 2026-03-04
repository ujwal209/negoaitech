"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Truck, Search, Plus, MapPin, Gauge, Loader2 } from "lucide-react";
import { getDealers } from "@/app/actions/admin";

export default function DealersPage() {
  const [dealers, setDealers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await getDealers();
      setDealers(data || []);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="p-6 lg:p-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Dealer Network</h1>
          <p className="text-zinc-500 text-sm mt-1">Monitor distribution nodes and network expansion metrics.</p>
        </div>
        <Link href="/admin/dealers/onboard" className="h-12 px-6 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-2xl font-bold transition-all shadow-xl shadow-[#00BC7D]/20 flex items-center gap-2">
          <Plus size={20} />
          Register Dealer
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
           <Loader2 className="animate-spin text-[#00BC7D]" size={40} />
           <p className="text-zinc-500 font-medium">Mapping distribution nodes...</p>
        </div>
      ) : dealers.length === 0 ? (
        <div className="text-center py-32 text-zinc-500">No registered dealers in the network yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {dealers.map((dealer) => (
            <div key={dealer.id} className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-8 rounded-[40px] shadow-sm hover:border-[#00BC7D]/30 transition-all flex flex-col">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-16 w-16 bg-blue-500/10 text-blue-500 rounded-3xl flex items-center justify-center">
                  <Truck size={32} />
                </div>
                <div>
                   <h3 className="text-lg font-bold">{dealer.business_name || 'Unnamed Dealer'}</h3>
                   <p className="text-xs text-zinc-500 flex items-center gap-1 font-medium italic">
                     <MapPin size={12} className="text-[#00BC7D]" />
                     {dealer.shop_address || 'Regional Hub'}
                   </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl border border-zinc-200/50 dark:border-zinc-800">
                  <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mb-1">Network Size</p>
                  <p className="text-xl font-black">{dealer.network_size || 0} Nodes</p>
                </div>
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl border border-zinc-200/50 dark:border-zinc-800">
                  <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mb-1">Status</p>
                  <p className="text-sm font-black text-emerald-500 uppercase tracking-widest">{dealer.status || 'Active'}</p>
                </div>
              </div>

              <button className="mt-auto w-full h-12 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-[#00BC7D] hover:text-white transition-all flex items-center justify-center gap-2">
                <Gauge size={14} />
                Analyze Performance
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
