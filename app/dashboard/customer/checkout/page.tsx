"use client";

import React, { useState, useEffect } from "react";
import { 
  CheckCircle2, 
  ShoppingBag, 
  ArrowRight, 
  MapPin, 
  CreditCard, 
  ShieldCheck,
  Package,
  ArrowLeft,
  Loader2
} from "lucide-react";
import { getCartItems, processCheckout } from "@/app/actions/customer";
import { getCustomerProfile } from "@/app/actions/auth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function CheckoutPage() {
  const [items, setItems] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderDone, setOrderDone] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [cartRes, profileRes] = await Promise.all([
        getCartItems(),
        getCustomerProfile()
      ]);
      
      if ('error' in cartRes) toast.error(cartRes.error);
      else setItems(cartRes.data || []);
      
      if (profileRes) setProfile(profileRes);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleCheckout = async () => {
    setIsProcessing(true);
    const res = await processCheckout();
    setIsProcessing(false);
    
    if ('error' in res) toast.error(res.error);
    else {
      setOrderDone(res.orderId);
      toast.success("Order placed successfully!");
    }
  };

  const subtotal = items.reduce((acc, curr) => acc + (Number(curr.product?.base_price || 0) * curr.quantity), 0);
  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  if (loading) {
     return <div className="p-20 text-center"><Loader2 className="w-10 h-10 mx-auto animate-spin text-[#00BC7D]" /></div>;
  }

  if (orderDone) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center space-y-8">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="h-24 w-24 bg-[#00BC7D] rounded-full flex items-center justify-center text-white shadow-2xl shadow-[#00BC7D]/40"
        >
          <CheckCircle2 size={48} />
        </motion.div>
        <div className="space-y-4">
           <h1 className="text-4xl font-black dark:text-white">Order Confirmed!</h1>
           <p className="text-zinc-500 font-medium max-w-md mx-auto">
             Thank you for your purchase. Your order <span className="text-[#00BC7D] font-bold">ORD-{orderDone.slice(0, 8).toUpperCase()}</span> has been placed.
           </p>
        </div>
        <div className="flex gap-4">
           <Link href="/dashboard/customer/orders" className="h-12 px-8 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-2xl font-black flex items-center gap-2 hover:scale-105 transition-all">
              Track Order
           </Link>
           <Link href="/dashboard/customer/marketplace" className="h-12 px-8 border border-zinc-200 dark:border-zinc-800 rounded-2xl font-black flex items-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all">
              Continue Shopping
           </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="p-20 text-center">
         <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
         <Link href="/dashboard/customer/marketplace" className="text-[#00BC7D] font-bold hover:underline">Go back to shop</Link>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 space-y-10 pb-20 max-w-6xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/customer/cart" className="h-10 w-10 flex items-center justify-center rounded-xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-500 hover:text-[#00BC7D] transition-all">
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">Checkout</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        <div className="lg:col-span-2 space-y-8">
           {/* Section 1: Customer Info */}
           <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-8 rounded-[40px] space-y-6">
              <div className="flex items-center gap-3 border-b border-zinc-50 dark:border-zinc-800 pb-4">
                 <div className="h-8 w-8 bg-[#00BC7D]/10 rounded-lg flex items-center justify-center text-[#00BC7D]">
                    <MapPin size={18} />
                 </div>
                 <h2 className="text-lg font-black dark:text-white">Shipping Details</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1 block">Full Name</label>
                    <p className="font-bold dark:text-white">{profile?.customer?.full_name || profile?.profile?.full_name || "N/A"}</p>
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1 block">Phone</label>
                    <p className="font-bold dark:text-white">{profile?.customer?.phone_number || "Not provided"}</p>
                 </div>
                 <div className="md:col-span-2">
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1 block">Delivery Address (Pick-up only)</label>
                    <p className="font-bold dark:text-white leading-relaxed">
                       {profile?.customer?.address_line || "No address saved"}<br />
                       {profile?.customer?.city}, {profile?.customer?.state} - {profile?.customer?.pincode}
                    </p>
                 </div>
              </div>
           </div>

           {/* Section 2: Order Review */}
           <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-8 rounded-[40px] space-y-6">
              <div className="flex items-center gap-3 border-b border-zinc-50 dark:border-zinc-800 pb-4">
                 <div className="h-8 w-8 bg-[#00BC7D]/10 rounded-lg flex items-center justify-center text-[#00BC7D]">
                    <ShoppingBag size={18} />
                 </div>
                 <h2 className="text-lg font-black dark:text-white">Order Items</h2>
              </div>
              <div className="space-y-4">
                 {items.map((item) => (
                   <div key={item.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-zinc-50 dark:bg-zinc-800 rounded-xl overflow-hidden flex items-center justify-center border border-zinc-100 dark:border-zinc-700">
                           {item.product?.image_url ? <img src={item.product.image_url} className="w-full h-full object-cover" /> : <Package size={20} className="text-zinc-400" />}
                        </div>
                        <div>
                           <p className="font-bold text-sm dark:text-white">{item.product?.name}</p>
                           <p className="text-xs font-bold text-zinc-400">Qty: {item.quantity} • ₹ {Number(item.product?.base_price).toLocaleString()} each</p>
                        </div>
                      </div>
                      <p className="font-black text-[#00BC7D]">₹ {(Number(item.product?.base_price) * item.quantity).toLocaleString()}</p>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        {/* Summary Sidebar */}
        <div className="space-y-6">
           <div className="bg-zinc-900 dark:bg-[#0A0A0A] p-8 rounded-[40px] text-white space-y-6 shadow-2xl relative overflow-hidden">
              <h2 className="text-xl font-black">Price Details</h2>
              <div className="space-y-4">
                 <div className="flex justify-between text-zinc-400">
                    <span className="text-sm font-bold">Subtotal</span>
                    <span className="text-sm font-black text-white">₹ {subtotal.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between text-zinc-400">
                    <span className="text-sm font-bold">GST (18%)</span>
                    <span className="text-sm font-black text-white">₹ {tax.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between text-[#00BC7D]">
                    <span className="text-sm font-bold uppercase tracking-widest text-[10px]">Delivery Discount</span>
                    <span className="text-sm font-black">- ₹ 0</span>
                 </div>
              </div>
              
              <div className="pt-6 border-t border-zinc-800">
                 <div className="flex justify-between items-end mb-8">
                    <div>
                       <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Payable Amount</p>
                       <p className="text-3xl font-black text-[#00BC7D]">₹ {total.toLocaleString()}</p>
                    </div>
                 </div>

                 <button 
                   onClick={handleCheckout}
                   disabled={isProcessing}
                   className="w-full h-14 bg-[#00BC7D] text-white rounded-[24px] font-black flex items-center justify-center gap-3 shadow-lg shadow-[#00BC7D]/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                 >
                    {isProcessing ? (
                       <>
                         <Loader2 className="w-5 h-5 animate-spin" />
                         Processing...
                       </>
                    ) : (
                       <>
                         Place Order & Pay
                         <ArrowRight size={20} />
                       </>
                    )}
                 </button>
              </div>
           </div>

           <div className="p-6 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 rounded-[32px] space-y-4">
              <div className="flex items-center gap-3">
                 <CreditCard className="w-4 h-4 text-zinc-400" />
                 <p className="text-xs font-bold text-zinc-500">Pick-up payment only</p>
              </div>
              <div className="flex items-center gap-3">
                 <ShieldCheck className="w-4 h-4 text-zinc-400" />
                 <p className="text-xs font-bold text-zinc-500">Anti-Fraud Protection Enabled</p>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
}
