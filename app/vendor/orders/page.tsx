"use client";

import React, { useState, useEffect } from "react";
import { 
  ShoppingBag, 
  Search, 
  Clock, 
  CheckCircle2, 
  Truck,
  Package,
  Loader2,
  MoreVertical,
  XCircle,
  Eye,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getVendorOrders, updateOrderStatusAction, rejectOrderAction } from "@/app/actions/vendor";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    const res = await getVendorOrders();
    if ('error' in res) toast.error(res.error);
    else setOrders(res.data || []);
    setLoading(false);
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    const res = await updateOrderStatusAction(orderId, newStatus);
    setUpdatingId(null);
    if ('error' in res) toast.error(res.error);
    else {
      toast.success(`Order moved to ${newStatus}`, {
        icon: <CheckCircle2 className="w-4 h-4 text-[#00BC7D]" />
      });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    }
  };

  const handleReject = async (orderId: string) => {
    if (!confirm("Are you sure you want to reject this order?")) return;
    setUpdatingId(orderId);
    const res = await rejectOrderAction(orderId);
    setUpdatingId(null);
    if ('error' in res) toast.error(res.error);
    else {
      toast.error("Order rejected", {
        icon: <XCircle className="w-4 h-4 text-red-500" />
      });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'rejected' } : o));
    }
  };

  const filteredOrders = orders.filter(o => 
    activeTab === "all" || o.status.toLowerCase() === activeTab.toLowerCase()
  );

  const getStatusConfig = (status: string) => {
    switch(status.toLowerCase()) {
      case 'delivered': return { label: 'Delivered', style: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/20', icon: <CheckCircle2 className="w-3.5 h-3.5" /> };
      case 'processing': return { label: 'Processing', style: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20', icon: <Loader2 className="w-3.5 h-3.5 animate-spin" /> };
      case 'shipped': return { label: 'Shipped', style: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 ring-indigo-500/20', icon: <Truck className="w-3.5 h-3.5" /> };
      case 'pending': return { label: 'Pending', style: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/20', icon: <Clock className="w-3.5 h-3.5" /> };
      case 'rejected': return { label: 'Rejected', style: 'bg-red-500/10 text-red-600 dark:text-red-400 ring-red-500/20', icon: <XCircle className="w-3.5 h-3.5" /> };
      default: return { label: status, style: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 ring-zinc-500/20', icon: <Package className="w-3.5 h-3.5" /> };
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-10 space-y-8 px-6 min-h-screen text-zinc-900 dark:text-zinc-100 selection:bg-[#00BC7D]/30">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#00BC7D] font-bold text-[10px] uppercase tracking-[0.2em] mb-1">
             <ShoppingBag className="w-4 h-4" />
             Corporate Fulfillment
          </div>
          <h1 className="text-3xl font-light tracking-tight sm:text-4xl">Order Intelligence</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">Streamlined logistics and order orchestration for your enterprise.</p>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="relative w-full md:w-72">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input 
                placeholder="Find a reference..."
                className="w-full h-12 pl-12 pr-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-[13px] font-medium transition-all focus:ring-2 focus:ring-[#00BC7D]/20 focus:border-[#00BC7D] outline-none shadow-sm"
              />
           </div>
        </div>
      </div>

      {/* Strategy Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none border-b border-zinc-100 dark:border-zinc-800">
        {["all", "pending", "processing", "shipped", "delivered", "rejected"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
               "h-10 px-5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap capitalize",
               activeTab === tab 
                 ? 'bg-[#00BC7D] text-white shadow-lg shadow-[#00BC7D]/20' 
                 : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main Table Interface */}
      <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[32px] overflow-hidden shadow-xl shadow-zinc-200/20 dark:shadow-none">
         {loading ? (
            <div className="p-32 flex flex-col items-center justify-center space-y-4">
               <div className="relative">
                  <Loader2 className="w-12 h-12 text-[#00BC7D] animate-spin" />
                  <div className="absolute inset-0 bg-[#00BC7D]/10 blur-xl rounded-full" />
               </div>
               <p className="text-sm font-semibold tracking-wide text-zinc-400 uppercase">Synchronizing Transactions</p>
            </div>
         ) : filteredOrders.length === 0 ? (
            <div className="p-32 flex flex-col items-center justify-center text-center space-y-6">
               <div className="h-20 w-20 bg-zinc-50 dark:bg-zinc-900 rounded-3xl flex items-center justify-center border border-zinc-100 dark:border-zinc-800">
                  <Package className="w-8 h-8 text-zinc-300 dark:text-zinc-700" />
               </div>
               <div className="space-y-2 max-w-sm">
                  <h3 className="text-xl font-medium tracking-tight">No activity detected</h3>
                  <p className="text-zinc-500 dark:text-zinc-400 text-sm">Synchronize your inventory or check back later for new customer demands.</p>
               </div>
            </div>
         ) : (
            <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                  <thead>
                     <tr className="bg-zinc-50/50 dark:bg-zinc-800/20 border-b border-zinc-100 dark:border-zinc-800/50">
                        <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-zinc-400 w-16"></th>
                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">Order Ref</th>
                        <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">Merchant/Client</th>
                        <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-widest text-zinc-400 text-center">Value</th>
                        <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-widest text-zinc-400 text-center">Status</th>
                        <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-zinc-400 text-right">Operations</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800/30">
                     {filteredOrders.map((order, i) => {
                       const isExpanded = expandedId === order.id;
                       const config = getStatusConfig(order.status);
                       
                       return (
                        <React.Fragment key={order.id}>
                          <motion.tr 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className={cn(
                              "group transition-all hover:bg-zinc-50 dark:hover:bg-zinc-800/30 cursor-pointer",
                              isExpanded && "bg-zinc-50 dark:bg-zinc-800/40"
                            )}
                            onClick={() => setExpandedId(isExpanded ? null : order.id)}
                          >
                             <td className="px-8 py-6">
                                <div className="h-8 w-8 flex items-center justify-center text-zinc-400 group-hover:text-[#00BC7D] transition-colors">
                                   {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                </div>
                             </td>
                             <td className="px-4 py-6">
                                <div className="flex flex-col gap-0.5">
                                   <span className="text-[13px] font-bold tracking-tight text-zinc-900 dark:text-white uppercase">#{order.id.slice(0, 8)}</span>
                                   <span className="text-[10px] font-medium text-zinc-400">{new Date(order.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                </div>
                             </td>
                             <td className="px-6 py-6 font-medium">
                                <div className="flex items-center gap-3">
                                   <div className="w-10 h-10 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-[12px] font-bold text-[#00BC7D] shadow-sm">
                                      {order.customer?.profiles?.full_name?.split(' ').map((n: string) => n[0]).join('') || '?'}
                                   </div>
                                   <div className="flex flex-col">
                                      <span className="text-[14px] text-zinc-900 dark:text-white font-medium">{order.customer?.profiles?.full_name || "Guest Customer"}</span>
                                      <span className="text-[11px] text-zinc-400">{order.customer?.profiles?.email}</span>
                                   </div>
                                </div>
                             </td>
                             <td className="px-6 py-6 text-center">
                                <div className="flex flex-col">
                                   <span className="text-[14px] font-bold text-zinc-900 dark:text-white">₹ {Number(order.total_amount).toLocaleString()}</span>
                                   <span className="text-[10px] text-zinc-400 uppercase font-black tracking-tighter">{order.items?.length || 0} Assets</span>
                                </div>
                             </td>
                             <td className="px-6 py-6 text-center">
                                <div className={cn(
                                   "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset",
                                   config.style
                                )}>
                                   {config.icon}
                                   {config.label}
                                </div>
                             </td>
                             <td className="px-8 py-6 text-right">
                                <div className="flex items-center justify-end gap-3" onClick={(e) => e.stopPropagation()}>
                                   {['pending', 'processing', 'shipped'].includes(order.status.toLowerCase()) && (
                                      <div className="flex items-center gap-2">
                                         {order.status.toLowerCase() === 'pending' && (
                                           <button 
                                              onClick={() => handleUpdateStatus(order.id, 'processing')}
                                              disabled={updatingId === order.id}
                                              className="h-9 px-4 bg-[#00BC7D] text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-[#00BC7D]/20 disabled:opacity-50"
                                           >
                                              Accept
                                           </button>
                                         )}
                                         {order.status.toLowerCase() === 'processing' && (
                                           <button 
                                              onClick={() => handleUpdateStatus(order.id, 'shipped')}
                                              disabled={updatingId === order.id}
                                              className="h-9 px-4 bg-[#00BC7D] text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-[#00BC7D]/20 disabled:opacity-50"
                                           >
                                              Ship Order
                                           </button>
                                         )}
                                         {order.status.toLowerCase() === 'shipped' && (
                                           <button 
                                              onClick={() => handleUpdateStatus(order.id, 'delivered')}
                                              disabled={updatingId === order.id}
                                              className="h-9 px-4 bg-[#00BC7D] text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-[#00BC7D]/20 disabled:opacity-50"
                                           >
                                              Complete
                                           </button>
                                         )}
                                         
                                         {order.status.toLowerCase() === 'pending' && (
                                           <button 
                                              onClick={() => handleReject(order.id)}
                                              disabled={updatingId === order.id}
                                              className="h-9 px-4 bg-red-500/10 text-red-500 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all disabled:opacity-50"
                                           >
                                              Reject
                                           </button>
                                         )}
                                      </div>
                                   )}
                                   <button className="h-10 w-10 flex items-center justify-center rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 hover:bg-[#00BC7D]/10 hover:text-[#00BC7D] text-zinc-400 transition-all border border-zinc-100 dark:border-zinc-800">
                                      <MoreVertical size={16} />
                                   </button>
                                </div>
                             </td>
                          </motion.tr>

                          {/* Expanded Order Details */}
                          <AnimatePresence>
                             {isExpanded && (
                               <tr>
                                  <td colSpan={6} className="px-8 pb-8 pt-0 bg-zinc-50/30 dark:bg-zinc-800/10">
                                     <motion.div 
                                       initial={{ opacity: 0, height: 0 }}
                                       animate={{ opacity: 1, height: 'auto' }}
                                       exit={{ opacity: 0, height: 0 }}
                                       className="overflow-hidden"
                                     >
                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-[28px] shadow-sm">
                                           {/* Item List */}
                                           <div className="lg:col-span-2 space-y-4">
                                              <h4 className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#00BC7D] flex items-center gap-2">
                                                 <Package size={14} /> 
                                                 Line Items
                                              </h4>
                                              <div className="space-y-3">
                                                 {order.items?.map((item: any) => (
                                                   <div key={item.id} className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/40 rounded-2xl border border-zinc-100 dark:border-zinc-800/50 transition-colors group/item">
                                                      <div className="flex items-center gap-4">
                                                         <div className="h-14 w-14 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 overflow-hidden shrink-0 group-hover/item:border-[#00BC7D] transition-colors">
                                                            {item.product?.image_url ? (
                                                              <img src={item.product.image_url} alt="" className="h-full w-full object-cover" />
                                                            ) : (
                                                              <div className="h-full w-full flex items-center justify-center text-zinc-300">
                                                                 <ImageIcon size={20} />
                                                              </div>
                                                            )}
                                                         </div>
                                                         <div className="flex flex-col gap-0.5">
                                                            <span className="text-sm font-bold text-zinc-900 dark:text-white">{item.product?.name || "Premium Product"}</span>
                                                            <span className="text-[11px] font-medium text-zinc-500 uppercase">Qty: {item.quantity}</span>
                                                         </div>
                                                      </div>
                                                      <div className="text-right">
                                                         <p className="text-sm font-bold">₹ {Number(item.unit_price).toLocaleString()}</p>
                                                         <p className="text-[11px] font-medium text-zinc-400">Unit Price</p>
                                                      </div>
                                                   </div>
                                                 ))}
                                              </div>
                                           </div>

                                           {/* Order Intelligence Card */}
                                           <div className="lg:col-span-1 space-y-6">
                                              <div className="p-6 bg-zinc-50 dark:bg-zinc-800/30 rounded-3xl border border-zinc-100 dark:border-zinc-800 space-y-6">
                                                 <div className="space-y-4">
                                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Order Summary</h4>
                                                    <div className="space-y-3">
                                                       <div className="flex justify-between text-sm">
                                                          <span className="text-zinc-500 font-medium">Subtotal</span>
                                                          <span className="font-bold">₹ {Number(order.total_amount).toLocaleString()}</span>
                                                       </div>
                                                       <div className="flex justify-between text-sm">
                                                          <span className="text-zinc-500 font-medium">Logistics</span>
                                                          <span className="text-emerald-500 font-bold">Calculated</span>
                                                       </div>
                                                       <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-end">
                                                          <span className="text-[11px] font-black uppercase text-zinc-400">Grand Total</span>
                                                          <span className="text-xl font-bold text-[#00BC7D]">₹ {Number(order.total_amount).toLocaleString()}</span>
                                                       </div>
                                                    </div>
                                                 </div>

                                                 <div className="space-y-3">
                                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Strategic Actions</h4>
                                                    <button className="w-full h-11 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all hover:opacity-90 active:scale-[0.98] flex items-center justify-center gap-2">
                                                       <Eye size={14} /> Inspect Full Audit
                                                    </button>
                                                 </div>
                                              </div>
                                           </div>
                                        </div>
                                     </motion.div>
                                  </td>
                               </tr>
                             )}
                          </AnimatePresence>
                        </React.Fragment>
                       );
                     })}
                  </tbody>
               </table>
            </div>
         )}
      </div>
      
      {/* Visual Accents */}
      <div className="fixed bottom-0 right-0 p-12 pointer-events-none opacity-[0.03] dark:opacity-[0.05]">
          <ShoppingBag size={400} />
      </div>

      <style jsx global>{`
        .scrollbar-none::-webkit-scrollbar { display: none; }
        .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
