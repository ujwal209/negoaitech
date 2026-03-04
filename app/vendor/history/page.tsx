"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, 
  Search, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Image as ImageIcon,
  ArrowUpRight,
  ShoppingCart,
  RefreshCcw,
  Zap,
  Package,
  Trash2
} from "lucide-react";
import { getExtractedBills, confirmAndAddToInventoryAction, deleteExtractionAction } from "@/app/actions/vendor";
import { toast } from "sonner";
import Link from "next/link";

export default function BillHistoryPage() {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [syncingId, setSyncingId] = useState<string | null>(null);

  useEffect(() => {
    loadBills();
  }, []);

  const loadBills = async () => {
    setLoading(true);
    const { data, error } = await getExtractedBills();
    if (error) {
      toast.error(error);
    } else {
      setBills(data || []);
    }
    setLoading(false);
  };

  const handleAddToInventory = async (bill: any) => {
    if (!bill.extracted_json?.items || !Array.isArray(bill.extracted_json.items)) {
      toast.error("No valid items found in this bill.");
      return;
    }
    
    setSyncingId(bill.id);
    const toastId = toast.loading("Syncing with inventory...");
    try {
      const res = await confirmAndAddToInventoryAction(bill.id, bill.extracted_json.items);
      if (res.error) throw new Error(res.error);
      
      toast.success("Inventory synchronized.", { id: toastId });
      loadBills(); 
    } catch (err: any) {
      toast.error(err.message || "Sync failed.", { id: toastId });
    } finally {
      setSyncingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const toastId = toast.loading("Deleting record...");
    try {
      const res = await deleteExtractionAction(id);
      if (res.error) throw new Error(res.error);
      toast.success("Record removed.", { id: toastId });
      loadBills();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete.", { id: toastId });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': 
        return { style: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20', label: 'Synchronized' };
      case 'extracted': 
        return { style: 'bg-[#00BC7D]/10 text-[#00BC7D] border-[#00BC7D]/20', label: 'Ready to Sync' };
      case 'pending': 
        return { style: 'bg-amber-500/10 text-amber-600 border-amber-500/20', label: 'Processing' };
      default: 
        return { style: 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20', label: status };
    }
  };

  const filteredBills = bills.filter(bill => {
    const vendorName = String(bill.extracted_json?.vendor_name || "").toLowerCase();
    const matchesSearch = vendorName.includes(search.toLowerCase()) || bill.id.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || bill.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#050505] text-zinc-900 dark:text-zinc-100 pb-20">
      <div className="max-w-7xl mx-auto px-6 py-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-1.5">
            <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight">Extraction History</h1>
            <p className="text-zinc-500 text-sm">Monitor and synchronize your AI-extracted invoice data.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={loadBills}
              className="h-11 w-11 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-center justify-center text-zinc-400 hover:text-[#00BC7D] transition-all"
              title="Refresh"
            >
               <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link 
              href="/vendor/extract"
              className="h-11 px-6 bg-[#00BC7D] hover:bg-[#00a86d] text-white rounded-xl font-medium text-sm transition-all flex items-center gap-2 shadow-sm"
            >
              <Zap className="w-4 h-4 fill-current" />
              New Extraction
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row items-center gap-4 mb-8">
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input 
              type="text" 
              placeholder="Filter by vendor or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-11 pr-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm outline-none focus:border-[#00BC7D] transition-all"
            />
          </div>

          <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto scrollbar-none">
            {['all', 'extracted', 'completed', 'pending'].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`h-9 px-4 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border shrink-0 ${
                  filter === s 
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100' 
                    : 'bg-white dark:bg-zinc-900 text-zinc-500 border-zinc-200 dark:border-zinc-800 hover:border-[#00BC7D]'
                }`}
              >
                {s === 'extracted' ? 'Ready to Sync' : s}
              </button>
            ))}
          </div>
        </div>

        {/* List Content */}
        <div className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
             <div className="divide-y divide-zinc-100 dark:divide-zinc-800/50">
               {[1, 2, 3].map(i => (
                 <div key={i} className="h-24 bg-zinc-50/50 dark:bg-zinc-800/20 animate-pulse" />
               ))}
             </div>
          ) : filteredBills.length > 0 ? (
             <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800/50">
                <AnimatePresence mode="popLayout">
                  {filteredBills.map((bill, idx) => {
                    const badge = getStatusBadge(bill.status);
                    const isSyncing = syncingId === bill.id;
                    const itemsCount = bill.extracted_json?.items?.length || 0;
                    
                    return (
                      <motion.div
                        key={bill.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col lg:flex-row lg:items-center justify-between p-5 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/10 transition-all gap-6"
                      >
                        {/* Info */}
                        <div className="flex items-center gap-5 flex-1 min-w-0">
                           <div className="h-16 w-14 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shrink-0">
                              {bill.image_url ? (
                                <img src={bill.image_url} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <ImageIcon className="w-5 h-5 text-zinc-300" />
                                </div>
                              )}
                           </div>
                           
                           <div className="flex-1 min-w-0">
                             <div className="flex items-center gap-2 mb-1">
                               <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${badge.style}`}>
                                  {badge.label}
                               </span>
                               <span className="text-[10px] text-zinc-400 font-medium">
                                 {new Date(bill.created_at).toLocaleDateString()}
                               </span>
                             </div>
                             <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                               {bill.extracted_json?.vendor_name || "Merchant"}
                             </h3>
                             <p className="text-[11px] text-zinc-400 font-medium">#{bill.id.slice(0, 8).toUpperCase()}</p>
                           </div>
                        </div>

                        {/* Metrics */}
                        <div className="flex items-center gap-10 lg:px-8 shrink-0">
                           <div className="flex flex-col">
                              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-tight">Items</span>
                              <span className="text-sm font-semibold">{itemsCount}</span>
                           </div>
                           <div className="flex flex-col">
                              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-tight">Total</span>
                              <span className="text-sm font-bold text-[#00BC7D]">
                                {bill.extracted_json?.currency || "$"} {bill.total_amount?.toLocaleString()}
                              </span>
                           </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 lg:min-w-[240px] justify-end shrink-0">
                           {bill.status === 'extracted' ? (
                             <button
                               onClick={() => handleAddToInventory(bill)}
                               disabled={isSyncing}
                               className="flex-1 h-10 bg-[#00BC7D] hover:bg-[#00a86d] text-white rounded-lg font-semibold text-xs transition-all flex items-center justify-center gap-2 px-4 disabled:opacity-50"
                             >
                               {isSyncing ? <RefreshCcw className="w-3.5 h-3.5 animate-spin" /> : (
                                 <>
                                   <ShoppingCart className="w-3.5 h-3.5" />
                                   <span>Sync Stock</span>
                                 </>
                               )}
                             </button>
                           ) : (
                             <div className="flex-1 h-10 bg-zinc-50 dark:bg-zinc-800/40 text-zinc-400 rounded-lg font-semibold text-[10px] uppercase flex items-center justify-center border border-zinc-100 dark:border-zinc-800 px-4">
                                {bill.status === 'completed' ? 'Synced' : bill.status}
                             </div>
                           )}

                           <Link 
                             href={`/vendor/history/${bill.id}`}
                             className="h-10 w-10 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg flex items-center justify-center shrink-0 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-all shadow-sm"
                           >
                             <ArrowUpRight className="w-4 h-4" />
                           </Link>

                           <button 
                             onClick={() => handleDelete(bill.id)}
                             className="h-10 w-10 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg flex items-center justify-center shrink-0 text-zinc-400 hover:text-red-500 transition-all shadow-sm"
                           >
                             <Trash2 className="w-4 h-4" />
                           </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
             </div>
          ) : (
             <div className="flex flex-col items-center justify-center min-h-[300px] text-center p-10">
               <FileText className="w-10 h-10 text-zinc-200 mb-4" />
               <h3 className="text-base font-semibold mb-1">No extraction history</h3>
               <p className="text-zinc-500 text-sm mb-6">Process a new invoice to see it here.</p>
               <Link 
                 href="/vendor/extract"
                 className="h-10 px-6 bg-[#00BC7D] text-white rounded-lg font-semibold text-sm transition-all shadow-sm"
               >
                 Extract Now
               </Link>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
