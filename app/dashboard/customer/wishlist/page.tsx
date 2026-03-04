"use client";

import React, { useState, useEffect } from "react";
import { Heart, ShoppingCart, Loader2, ShoppingBag } from "lucide-react";
import { getWishlistProducts } from "@/app/actions/customer";
import { toast } from "sonner";
import Link from "next/link";

export default function WishlistPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlist = async () => {
      setLoading(true);
      const res = await getWishlistProducts();
      if ('error' in res) toast.error(res.error);
      else setProducts(res.data || []);
      setLoading(false);
    };
    fetchWishlist();
  }, []);

  return (
    <div className="p-6 lg:p-10 space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">My Wishlist</h1>
        <p className="text-zinc-500 dark:text-zinc-400 font-medium">Items you've saved for later negotiations.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="aspect-[4/5] bg-zinc-100 dark:bg-zinc-900 rounded-[32px] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-6">
           <div className="h-24 w-24 bg-red-500/10 rounded-full flex items-center justify-center">
              <Heart className="w-12 h-12 text-red-500" />
           </div>
           <div className="max-w-sm">
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">Your list is empty</h2>
              <p className="text-zinc-500 font-medium mt-2">Start exploring the marketplace and heart items you'd like to negotiate on later.</p>
           </div>
           <Link href="/dashboard/customer/marketplace" className="h-12 px-8 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-2xl font-bold transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/20 flex items-center">
              Go to Marketplace
           </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-[32px] overflow-hidden group shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
              <div className="aspect-square bg-zinc-50 dark:bg-zinc-800 relative">
                 <div className="absolute inset-0 flex items-center justify-center">
                   {product.image_url ? (
                     <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                   ) : (
                     <ShoppingBag className="w-12 h-12 text-zinc-200 dark:text-zinc-700 group-hover:scale-110 transition-transform" />
                   )}
                 </div>
              </div>
              <div className="p-6 space-y-4">
                 <div>
                   <h3 className="font-bold text-zinc-900 dark:text-white truncate">{product.name}</h3>
                   <p className="text-xs font-bold text-zinc-400 uppercase tracking-tighter mt-1">{product.vendor?.business_name}</p>
                 </div>
                 <div className="flex items-center justify-between">
                    <p className="text-xl font-black text-[#00BC7D]">₹ {(product.base_price || 0).toLocaleString()}</p>
                    <Link href="/dashboard/customer/negotiations" className="h-9 px-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl flex items-center justify-center hover:scale-105 transition-transform active:scale-95 text-xs font-bold">
                      Negotiate
                    </Link>
                 </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
