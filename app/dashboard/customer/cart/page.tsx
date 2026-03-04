"use client";

import React, { useState, useEffect } from "react";
import { 
  Trash2, 
  Minus, 
  Plus, 
  ShoppingBag, 
  ArrowRight, 
  ShieldCheck, 
  Package,
  ArrowLeft,
  Truck
} from "lucide-react";
import { getCartItems, updateCartQuantity, removeFromCart } from "@/app/actions/customer";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function CartPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    setLoading(true);
    const res = await getCartItems();
    if ('error' in res) toast.error(res.error);
    else setItems(res.data || []);
    setLoading(false);
  };

  const handleUpdateQuantity = async (itemId: string, currentQty: number, delta: number) => {
    const newQty = currentQty + delta;
    if (newQty < 1) return;
    
    setUpdatingId(itemId);
    const res = await updateCartQuantity(itemId, newQty);
    setUpdatingId(null);
    
    if ('error' in res) toast.error(res.error);
    else {
      setItems(prev => prev.map(item => item.id === itemId ? { ...item, quantity: newQty } : item));
    }
  };

  const handleRemove = async (itemId: string) => {
    const res = await removeFromCart(itemId);
    if ('error' in res) toast.error(res.error);
    else {
      setItems(prev => prev.filter(item => item.id !== itemId));
      toast.success("Item removed from cart");
    }
  };

  const subtotal = items.reduce((acc, curr) => acc + (Number(curr.product?.base_price || 0) * curr.quantity), 0);
  const tax = subtotal * 0.18; // 18% GST mock
  const total = subtotal + tax;

  if (loading) {
    return (
      <div className="p-6 lg:p-10 space-y-8 animate-pulse">
        <div className="h-20 bg-zinc-100 dark:bg-zinc-900 rounded-3xl w-1/3" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-4">
             {[1,2,3].map(i => <div key={i} className="h-32 bg-zinc-100 dark:bg-zinc-900 rounded-[32px]" />)}
          </div>
          <div className="h-64 bg-zinc-100 dark:bg-zinc-900 rounded-[32px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 space-y-10 pb-20">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/customer/marketplace" className="h-10 w-10 flex items-center justify-center rounded-xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-500 hover:text-[#00BC7D] transition-all">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Shopping Cart</h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium">You have {items.length} items in your cart.</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
           <div className="h-24 w-24 bg-[#00BC7D]/10 rounded-full flex items-center justify-center text-[#00BC7D]">
              <ShoppingBag size={48} />
           </div>
           <div>
              <h2 className="text-2xl font-black dark:text-white">Your cart is empty</h2>
              <p className="text-zinc-500 font-medium mt-1">Looks like you haven't added anything to your cart yet.</p>
           </div>
           <Link href="/dashboard/customer/marketplace" className="h-12 px-8 bg-[#00BC7D] text-white rounded-2xl font-black shadow-lg shadow-[#00BC7D]/20 hover:scale-105 transition-all active:scale-95 flex items-center gap-2">
              Start Shopping
              <ArrowRight size={18} />
           </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-6">
             <AnimatePresence mode="popLayout">
               {items.map((item) => (
                 <motion.div 
                   key={item.id}
                   layout
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, scale: 0.95 }}
                   className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-6 rounded-[32px] flex flex-col md:flex-row items-center gap-6 group hover:shadow-xl hover:shadow-[#00BC7D]/5 transition-all"
                 >
                   <div className="h-24 w-24 bg-zinc-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden border border-zinc-100 dark:border-zinc-700">
                      {item.product?.image_url ? (
                        <img src={item.product.image_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Package size={32} className="text-zinc-300" />
                      )}
                   </div>
                   
                   <div className="flex-1 space-y-1 text-center md:text-left">
                      <p className="text-[10px] font-black uppercase tracking-widest text-[#00BC7D] mb-1">{item.product?.category || "General"}</p>
                      <h3 className="text-lg font-bold dark:text-white leading-tight group-hover:text-[#00BC7D] transition-colors">{item.product?.name}</h3>
                      <p className="text-xs font-bold text-zinc-400 uppercase tracking-tighter">{item.product?.vendor?.business_name}</p>
                   </div>

                   <div className="flex items-center gap-8">
                      <div className="flex items-center gap-4 bg-zinc-50 dark:bg-zinc-800/50 p-2 rounded-2xl border border-zinc-100 dark:border-zinc-700">
                         <button 
                           onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                           className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-white dark:hover:bg-zinc-900 text-zinc-500 transition-all disabled:opacity-30"
                           disabled={item.quantity <= 1 || updatingId === item.id}
                         >
                            <Minus size={14} />
                         </button>
                         <span className="w-4 text-center font-black text-sm">{item.quantity}</span>
                         <button 
                           onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                           className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-white dark:hover:bg-zinc-900 text-zinc-500 transition-all"
                           disabled={updatingId === item.id}
                         >
                            <Plus size={14} />
                         </button>
                      </div>

                      <div className="text-right min-w-[100px]">
                         <p className="text-sm font-bold text-zinc-400 line-through mb-1 opacity-0">₹ 0</p>
                         <p className="text-xl font-black text-zinc-900 dark:text-white">₹ {(Number(item.product?.base_price || 0) * item.quantity).toLocaleString()}</p>
                      </div>

                      <button 
                        onClick={() => handleRemove(item.id)}
                        className="h-10 w-10 flex items-center justify-center rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-500/5 transition-all"
                      >
                         <Trash2 size={18} />
                      </button>
                   </div>
                 </motion.div>
               ))}
             </AnimatePresence>
          </div>

          {/* Summary Section */}
          <div className="space-y-6 lg:sticky lg:top-10">
             <div className="bg-zinc-900 dark:bg-[#0A0A0A] rounded-[40px] p-8 text-white space-y-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#00BC7D] rounded-full blur-[100px] opacity-20 -mr-16 -mt-16" />
                
                <h2 className="text-xl font-black relative z-10">Order Summary</h2>
                
                <div className="space-y-4 relative z-10">
                   <div className="flex justify-between items-center text-zinc-400">
                      <span className="text-sm font-bold">Subtotal ({items.length} items)</span>
                      <span className="text-sm font-black text-white">₹ {subtotal.toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between items-center text-zinc-400">
                      <span className="text-sm font-bold">GST (18%)</span>
                      <span className="text-sm font-black text-white">₹ {tax.toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between items-center text-zinc-400">
                      <span className="text-sm font-bold">Delivery Fee</span>
                      <span className="text-xs font-black text-[#00BC7D] uppercase tracking-widest">Free (Pick-up only)</span>
                   </div>
                </div>

                <div className="pt-8 border-t border-zinc-800 space-y-6 relative z-10">
                   <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Total to pay</p>
                        <p className="text-4xl font-black text-[#00BC7D]">₹ {total.toLocaleString()}</p>
                      </div>
                   </div>

                   <Link href="/dashboard/customer/checkout" className="w-full h-14 bg-[#00BC7D] text-white rounded-2xl font-black flex items-center justify-center gap-3 shadow-lg shadow-[#00BC7D]/20 hover:scale-[1.02] transition-all active:scale-95 group">
                      Checkout Now
                      <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                   </Link>
                </div>
             </div>

             <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-6 rounded-[32px] space-y-4 shadow-sm">
                <div className="flex items-center gap-3">
                   <div className="h-10 w-10 bg-[#00BC7D]/10 rounded-xl flex items-center justify-center text-[#00BC7D]">
                      <ShieldCheck size={20} />
                   </div>
                   <p className="text-xs font-bold dark:text-zinc-300">Safe & Secure Transactions</p>
                </div>
                <div className="flex items-center gap-3">
                   <div className="h-10 w-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500">
                      <Package size={20} />
                   </div>
                   <p className="text-xs font-bold dark:text-zinc-300">In-Store Pickup Available</p>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
