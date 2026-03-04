"use client";

import React, { useState, useEffect } from "react";
import { ShoppingBag, Package, Truck, CheckCircle2, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { getAllCustomerOrders } from "@/app/actions/customer";
import { toast } from "sonner";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      const res = await getAllCustomerOrders();
      if ('error' in res) toast.error(res.error);
      else setOrders(res.data || []);
      setLoading(false);
    };
    fetchOrders();
  }, []);

  const getStatusSteps = (status: string) => {
    const steps = [
      { label: "Ordered", active: true },
      { label: "Processing", active: ['processing', 'shipped', 'delivered'].includes(status) },
      { label: "Shipped", active: ['shipped', 'delivered'].includes(status) },
      { label: "Delivered", active: status === 'delivered' },
    ];
    return steps;
  };

  return (
    <div className="p-6 lg:p-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">My Orders</h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium">Track and manage your recent purchases.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Order ID or Vendor..." 
            className="w-full h-11 pl-10 pr-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#00BC7D] transition-all"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          {[1, 2].map(i => (
            <div key={i} className="h-64 bg-zinc-100 dark:bg-zinc-900 rounded-[32px] animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="p-20 text-center border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[40px]">
          <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-zinc-300" />
          <p className="text-zinc-500 font-medium">You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const steps = getStatusSteps(order.status);
            return (
              <div key={order.id} className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-[32px] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="p-6 border-b border-zinc-50 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-[#00BC7D]/10 rounded-2xl flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-[#00BC7D]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg dark:text-white">ORD-{order.id.slice(0, 4).toUpperCase()} - {order.vendor?.business_name}</h3>
                      <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mt-0.5">
                        Purchased on {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="text-right">
                       <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Total Amount</p>
                       <p className="text-xl font-black text-[#00BC7D]">₹ {order.total_amount?.toLocaleString()}</p>
                     </div>
                     <button className="h-10 px-6 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl font-bold text-sm hover:scale-105 transition-transform active:scale-95 ml-4">
                       Details
                     </button>
                  </div>
                </div>
                
                <div className="p-8">
                  <div className="relative flex items-center justify-between max-w-2xl mx-auto">
                    <div className="absolute top-5 left-0 right-0 h-0.5 bg-zinc-100 dark:bg-zinc-800 -z-0" />
                    <div className="absolute top-5 left-0 h-0.5 bg-[#00BC7D] -z-0" style={{ width: `${(steps.filter(s => s.active).length - 1) * (100 / (steps.length - 1))}%` }} />

                    {steps.map((step, idx) => (
                      <div key={idx} className="relative z-10 flex flex-col items-center gap-2">
                        <div className={cn(
                          "h-10 w-10 rounded-full border-4 border-white dark:border-zinc-900 flex items-center justify-center transition-all",
                          step.active ? "bg-[#00BC7D] text-white" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400"
                        )}>
                          {idx === 0 && <CheckCircle2 className="w-5 h-5" />}
                          {idx === 1 && <Package className="w-5 h-5" />}
                          {idx === 2 && <Truck className="w-5 h-5" />}
                          {idx === 3 && <Package className="w-5 h-5" />}
                        </div>
                        <div className="text-center">
                          <p className={cn("text-xs font-bold uppercase tracking-tighter", step.active ? "text-zinc-900 dark:text-white" : "text-zinc-400")}>
                            {step.label}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
