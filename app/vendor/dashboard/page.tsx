"use client";

import React, { useEffect, useState } from "react";
import { Store, Package, FileText, TrendingUp, Plus, ArrowUpRight, ShoppingBag, Clock } from "lucide-react";
import { getInventoryAction, getExtractedBills, getVendorOrders } from "@/app/actions/vendor";
import { toast } from "sonner";
import Link from "next/link";

export default function VendorDashboard() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [invRes, billsRes, ordersRes] = await Promise.all([
        getInventoryAction(),
        getExtractedBills(),
        getVendorOrders()
      ]);

      if (invRes.error) toast.error(invRes.error);
      else setInventory(invRes.data || []);

      if (billsRes.error) toast.error(billsRes.error);
      else setBills(billsRes.data || []);

      if ('data' in ordersRes) setOrders(ordersRes.data || []);

      setLoading(false);
    };
    fetchData();
  }, []);

  const totalProducts = inventory.length;
  const pendingBills = bills.filter(b => b.status === "pending" || b.status === "extracted").length;
  const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#050505] text-zinc-900 dark:text-zinc-100 p-6 lg:p-10 font-sans pb-20">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-[#00BC7D]/10 rounded-md">
                <Store className="w-5 h-5 text-[#00BC7D]" />
              </div>
              <h1 className="text-2xl font-semibold tracking-tight">Vendor Portal</h1>
            </div>
            <p className="text-zinc-500 text-sm">Manage your inventory and track bill extractions.</p>
          </div>
          
          <Link 
            href="/vendor/inventory"
            className="h-10 px-4 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-md font-medium transition-all flex items-center gap-2 text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span className="border-l border-white/20 pl-2">Add Product</span>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <Package className="w-5 h-5 text-[#00BC7D]" />
            </div>
            <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider mb-1">Total Products</p>
            <p className="text-2xl font-semibold">
              {loading ? "..." : totalProducts}
            </p>
          </div>
          
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <ShoppingBag className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider mb-1">Active Orders</p>
            <p className="text-2xl font-semibold">
              {loading ? "..." : activeOrders}
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <FileText className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider mb-1">Pending Syncs</p>
            <p className="text-2xl font-semibold">
              {loading ? "..." : pendingBills}
            </p>
          </div>
        </div>

        {/* Recent Orders Overview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1 text-zinc-500">
             <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#00BC7D]" />
                Recent Orders
             </h2>
             <Link href="/vendor/orders" className="text-[#00BC7D] text-xs font-medium hover:underline flex items-center gap-1">
               Go to Order Hub <ArrowUpRight className="w-3 h-3" />
             </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
             {loading ? (
                [1,2,3,4].map(i => <div key={i} className="h-24 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 animate-pulse rounded-xl" />)
             ) : orders.length === 0 ? (
                <div className="col-span-full p-10 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl text-center text-zinc-500">
                   <ShoppingBag className="w-8 h-8 mx-auto mb-3 opacity-20" />
                   <p className="text-sm font-medium">No customer orders yet.</p>
                </div>
             ) : (
                orders.slice(0, 4).map(order => (
                   <div key={order.id} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-xl shadow-sm space-y-3 hover:border-[#00BC7D] transition-colors">
                      <div className="flex justify-between items-start">
                         <div className="h-8 w-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-black uppercase text-zinc-500">
                            {order.customer?.profiles?.full_name?.split(' ').map((n: string) => n[0]).join('') || '?'}
                         </div>
                         <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                            order.status.toLowerCase() === 'delivered' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'
                         }`}>
                            {order.status}
                         </span>
                      </div>
                      <div>
                         <p className="text-sm font-bold truncate">{order.customer?.profiles?.full_name || "Guest Customer"}</p>
                         <p className="text-[10px] font-bold text-zinc-400">₹ {Number(order.total_amount).toLocaleString()}</p>
                      </div>
                   </div>
                ))
             )}
          </div>
        </div>

        {/* Dynamic Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Recent Inventory */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between px-1">
               <h2 className="text-lg font-semibold">Recent Inventory Updates</h2>
               <Link href="/vendor/inventory" className="text-[#00BC7D] text-xs font-medium hover:underline flex items-center gap-1">
                 View All <ArrowUpRight className="w-3 h-3" />
               </Link>
            </div>
            
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden shadow-sm">
              {loading ? (
                <div className="p-10 flex justify-center"><div className="animate-pulse w-32 h-4 bg-zinc-200 dark:bg-zinc-800 rounded"></div></div>
              ) : inventory.length === 0 ? (
                <div className="p-10 text-center text-zinc-500">
                  <Package className="w-8 h-8 mx-auto mb-3 opacity-20" />
                  <p className="text-sm font-medium">No inventory movements recorded.</p>
                </div>
              ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {inventory.slice(0, 5).map((item) => (
                    <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/20 transition-colors">
                      <div className="flex items-center gap-4 min-w-0">
                         <div className="h-10 w-10 bg-zinc-100 dark:bg-zinc-800 rounded-md border border-zinc-200 dark:border-zinc-700 overflow-hidden shrink-0">
                           {item.product?.image_url || item.product?.avatar_url ? (
                             <img src={item.product.image_url || item.product.avatar_url} alt="" className="h-full w-full object-cover" />
                           ) : (
                             <div className="w-full h-full flex items-center justify-center">
                               <Package className="w-5 h-5 text-zinc-400" />
                             </div>
                           )}
                         </div>
                         <div className="min-w-0">
                           <p className="text-sm font-semibold truncate text-zinc-900 dark:text-zinc-100">{item.product?.name}</p>
                           <p className="text-[10px] text-zinc-500 uppercase mt-0.5">{item.product?.category || "General"}</p>
                         </div>
                      </div>
                      <div className="sm:text-right shrink-0 bg-zinc-50 dark:bg-zinc-800/50 p-2 sm:p-0 sm:bg-transparent rounded-md flex sm:block items-center justify-between">
                         <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{item.quantity_available} {item.unit || "units"}</p>
                         <p className="text-[10px] text-zinc-500 uppercase mt-0.5 sm:mt-0">₹ {item.cost_price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Extractions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
               <h2 className="text-lg font-semibold">Bill Extractions</h2>
               <Link href="/vendor/history" className="text-[#00BC7D] text-xs font-medium hover:underline flex items-center gap-1">
                 View All <ArrowUpRight className="w-3 h-3" />
               </Link>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-sm">
               {loading ? (
                  <div className="p-10 flex justify-center"><div className="animate-pulse w-32 h-4 bg-zinc-200 dark:bg-zinc-800 rounded"></div></div>
               ) : bills.length === 0 ? (
                  <div className="p-10 text-center text-zinc-500">
                    <FileText className="w-8 h-8 mx-auto mb-3 opacity-20" />
                    <p className="text-sm font-medium">No extractions found.</p>
                  </div>
               ) : (
                 <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                   {bills.slice(0, 5).map(bill => (
                      <Link 
                        href={`/vendor/history/${bill.id}`} 
                        key={bill.id} 
                        className="flex items-center gap-3 p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/20 transition-colors group"
                      >
                        <div className={`h-8 w-8 rounded-md flex items-center justify-center shrink-0 border transition-all ${bill.status === 'completed' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700'}`}>
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate group-hover:text-[#00BC7D] transition-colors">{bill.extracted_json?.vendor_name || "Unknown Merchant"}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] text-zinc-400 font-medium whitespace-nowrap">
                              {new Date(bill.created_at).toLocaleDateString()}
                            </span>
                            <span className="text-[9px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded font-medium uppercase tracking-wide border border-zinc-200 dark:border-zinc-700">
                              {bill.status}
                            </span>
                          </div>
                        </div>
                      </Link>
                   ))}
                 </div>
               )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
