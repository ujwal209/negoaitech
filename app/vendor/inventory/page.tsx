"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Box, 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowUpRight, 
  Edit3, 
  Trash2, 
  Zap,
  Package,
  ShoppingCart,
  TrendingDown,
  RefreshCcw,
  Tag
} from "lucide-react";
import { getInventoryAction, updateInventoryStockAction, deleteInventoryItemAction } from "@/app/actions/vendor";
import { toast } from "sonner";
import Link from "next/link";

export default function InventoryPage() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");


  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    setLoading(true);
    const { data, error } = await getInventoryAction();
    if (error) {
      toast.error(error);
    } else {
      setInventory(data || []);
    }
    setLoading(false);
  };

  const filteredInventory = inventory.filter(item => {
    const itemCat = item.product?.category || "General";
    const matchesSearch = item.product?.name?.toLowerCase().includes(search.toLowerCase()) || 
                         itemCat.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || item.status === filter;
    const matchesCategory = categoryFilter === "all" || itemCat === categoryFilter;
    
    return matchesSearch && matchesFilter && matchesCategory;
  });

  const categories = Array.from(new Set(inventory.map(item => item.product?.category || "General")));



  const handleDeleteItem = async (id: string, name: string) => {    
    const toastId = toast.loading("Deleting item...");
    const res = await deleteInventoryItemAction(id);
    
    if (res.success) {
      toast.success("Item removed from vault.", { id: toastId });
      loadInventory();
    } else {
      toast.error(res.error || "Failed to delete item.", { id: toastId });
    }
  };

  const getStatusBadge = (quantity: number, status: string) => {
    if (quantity <= 0) return { label: 'Out of Stock', style: 'bg-red-500/10 text-red-500 ring-red-500/20', icon: <TrendingDown className="w-3 h-3" /> };
    if (quantity < 10) return { label: 'Low Stock', style: 'bg-amber-500/10 text-amber-500 ring-amber-500/20', icon: <AlertTriangle className="w-3 h-3" /> };
    return { label: 'In Stock', style: 'bg-[#00BC7D]/10 text-[#00BC7D] ring-[#00BC7D]/20', icon: <CheckCircle2 className="w-3 h-3" /> };
  };

  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-[#050505] text-zinc-900 dark:text-white pb-20">
      <div className="max-w-7xl mx-auto px-6 py-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#00BC7D]">
               <Box className="w-5 h-5" />
               <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Management Hub</span>
            </div>
            <h1 className="text-4xl font-semibold tracking-tight">Live Inventory</h1>
            <p className="text-zinc-500 dark:text-zinc-400 max-w-md">Monitor stock levels, analyze asset movement, and restock products with Llama-4 precision.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={loadInventory}
              className="h-12 w-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex items-center justify-center text-zinc-500 hover:text-[#00BC7D] transition-all active:scale-95"
            >
               <RefreshCcw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link 
              href="/vendor/extract"
              className="h-12 px-6 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-2xl font-semibold text-sm transition-all flex items-center gap-3 shadow-2xl shadow-[#00BC7D]/20 active:scale-95"
            >
              <Zap className="w-4 h-4 fill-current" />
              Restock with AI
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="space-y-4 mb-8">
          <div className="flex flex-col lg:flex-row items-center gap-4">
            <div className="relative w-full lg:flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-[#00BC7D] transition-colors" />
              <input 
                type="text" 
                placeholder="Search by product name, category or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-14 pl-12 pr-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[24px] text-sm font-semibold focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/5 outline-none transition-all shadow-sm"
              />
            </div>

            <div className="relative flex-shrink-0 w-full lg:w-64">
               <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <Tag className="w-4 h-4 text-zinc-400" />
               </div>
               <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full h-14 pl-12 pr-10 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[24px] text-sm font-semibold focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/5 outline-none transition-all shadow-sm appearance-none cursor-pointer"
               >
                  <option value="all">Every Category</option>
                  {categories.map((cat, i) => (
                    <option key={i} value={cat}>{cat}</option>
                  ))}
               </select>
               <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                  <Filter className="w-4 h-4 text-zinc-400" />
               </div>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none snap-x h-14">
            {['all', 'in_stock', 'low_stock', 'out_of_stock'].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s === 'low_stock' ? 'in_stock' : s)} 
                className={`h-full px-6 rounded-2xl text-[10px] font-semibold uppercase tracking-widest transition-all whitespace-nowrap snap-start flex-shrink-0 ${
                  filter === s 
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xl' 
                    : 'bg-white dark:bg-zinc-900 text-zinc-500 border border-zinc-200 dark:border-zinc-800 hover:border-[#00BC7D]/30 dark:hover:border-[#00BC7D]/30'
                }`}
              >
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Content Table */}
        <div className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-[40px] overflow-hidden backdrop-blur-3xl shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800/50">
                  <th className="px-8 py-6 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">Product Line</th>
                  <th className="px-6 py-6 text-[10px] font-semibold uppercase tracking-widest text-zinc-400 text-center">Metrics</th>
                  <th className="px-6 py-6 text-[10px] font-semibold uppercase tracking-widest text-zinc-400 text-center">Stock Level</th>
                  <th className="px-6 py-6 text-[10px] font-semibold uppercase tracking-widest text-zinc-400 text-center">Valuation</th>
                  <th className="px-8 py-6 text-[10px] font-semibold uppercase tracking-widest text-zinc-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800/30">
                {loading ? (
                  [1, 2, 3, 4, 5].map(i => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="h-20 bg-zinc-100/30 dark:bg-zinc-800/10"></td>
                    </tr>
                  ))
                ) : filteredInventory.length > 0 ? (
                  filteredInventory.map((item) => {
                    const badge = getStatusBadge(item.quantity_available, item.status);
                    const catName = item.product?.category || "General";
                    return (
                      <motion.tr 
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="group hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors"
                      >
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="h-14 w-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center border border-zinc-200 dark:border-zinc-700 overflow-hidden shrink-0">
                              {item.product?.image_url || item.product?.avatar_url ? (
                                <img src={item.product?.image_url || item.product?.avatar_url} alt="" className="h-full w-full object-cover" />
                              ) : (
                                <Package className="w-6 h-6 text-zinc-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                               <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate max-w-[200px]">{item.product?.name}</p>
                               <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-tighter">{catName} • Batch #{item.id.slice(0, 6)}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-center">
                           <div className="inline-flex flex-col items-center">
                              <p className="text-sm font-semibold">{item.quantity_available}</p>
                              <span className="text-[9px] font-semibold text-zinc-400 uppercase">Units</span>
                           </div>
                        </td>
                        <td className="px-6 py-6 text-center">
                          <div className={`mx-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-widest ring-1 ring-inset ${badge.style}`}>
                             {badge.icon}
                             {badge.label}
                          </div>
                        </td>
                        <td className="px-6 py-6 text-center">
                            <div className="inline-flex flex-col items-center">
                              <p className="sm:text-sm font-semibold text-[#00BC7D]">₹ {item.cost_price || 0}</p>
                              <span className="text-[9px] font-semibold text-zinc-400 uppercase">Cost/Unit</span>
                           </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                             <Link 
                               href={`/vendor/inventory/${item.id}`}
                               className="h-10 w-10 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-[#00BC7D] hover:border-[#00BC7D]/30 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                               title="Edit Inventory Item"
                             >
                               <Edit3 className="w-4 h-4" />
                             </Link>
                             <button 
                               onClick={() => handleDeleteItem(item.id, item.product?.name || "this item")}
                               className="h-10 w-10 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:border-red-500/30 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                               title="Delete Inventory Item"
                             >
                               <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center">
                       <div className="flex flex-col items-center gap-4">
                          <div className="h-20 w-20 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center">
                             <Box className="w-8 h-8 text-zinc-400" />
                          </div>
                          <div className="space-y-1">
                             <h4 className="font-semibold">Inventory Vault Empty</h4>
                             <p className="text-zinc-500 text-sm max-w-xs">Scan a purchase bill with Llama-4 AI to automatically populate your inventory.</p>
                          </div>
                          <Link href="/vendor/extract" className="mt-4 text-[#00BC7D] text-sm font-semibold flex items-center gap-2 hover:gap-3 transition-all">
                             Extract Bills Now <ArrowUpRight className="w-4 h-4" />
                          </Link>
                       </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
