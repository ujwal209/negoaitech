"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Store, Search, Filter, Plus, ChevronRight, Globe, Loader2 } from "lucide-react";
import { getVendors } from "@/app/actions/admin";

export default function VendorsPage() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await getVendors();
      setVendors(data || []);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="p-6 lg:p-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Vendor Directory</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage bulk supply partners and inventory pipelines.</p>
        </div>
        <Link href="/admin/vendors/onboard" className="h-12 px-6 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-2xl font-bold transition-all shadow-xl shadow-[#00BC7D]/20 flex items-center gap-2">
          <Plus size={20} />
          Onboard Vendor
        </Link>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input className="w-full h-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-12 pr-4 text-sm outline-none focus:border-[#00BC7D]" placeholder="Search vendors by name, GSTIN..." />
        </div>
        <button className="h-12 px-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm font-bold flex items-center gap-2">
          <Filter size={18} />
          Filters
        </button>
      </div>

      <div className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-[40px] overflow-hidden">
        {loading ? (
            <div className="p-20 flex flex-col items-center justify-center gap-4 text-zinc-500">
               <Loader2 className="animate-spin text-[#00BC7D]" size={32} />
               <p className="text-sm font-medium">Synchronizing vendor ecosystem...</p>
            </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800">
                <th className="p-6 text-xs font-black uppercase tracking-widest text-zinc-400">Vendor Node</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-zinc-400">Owner</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-zinc-400">Inventory</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-zinc-400">Status</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-zinc-400 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {vendors.length === 0 ? (
                <tr>
                   <td colSpan={5} className="p-20 text-center text-zinc-500 text-sm">No active vendors found.</td>
                </tr>
              ) : vendors.map((vendor, i) => (
                <tr key={vendor.id} className="border-b border-zinc-50 dark:border-zinc-900/50 group hover:bg-zinc-100/50 dark:hover:bg-zinc-800/20 transition-all">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 bg-[#00BC7D]/10 text-[#00BC7D] rounded-xl flex items-center justify-center font-black">
                        {vendor.business_name?.[0] || 'V'}
                      </div>
                      <div>
                        <p className="font-bold text-sm">{vendor.business_name || 'Unnamed Vendor'}</p>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest">GST: {vendor.gstin || 'N/A'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                    {vendor.profiles?.full_name || 'N/A'}
                  </td>
                  <td className="p-6">
                    <span className="text-sm font-bold">{vendor.inventory_count || 0} Units</span>
                  </td>
                  <td className="p-6">
                    <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-full ${
                      vendor.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                    }`}>
                      {vendor.status || 'pending'}
                    </span>
                  </td>
                  <td className="p-6 text-right">
                    <button className="h-10 px-4 bg-zinc-100 dark:bg-zinc-900 rounded-xl text-xs font-bold hover:bg-[#00BC7D] hover:text-white transition-all">Manage</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
