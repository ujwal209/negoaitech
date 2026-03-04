"use client";

import React, { useState, useEffect } from "react";
import { 
  Search, 
  Filter, 
  ShoppingCart, 
  ShoppingBag, 
  Star, 
  Zap, 
  TrendingDown, 
  ArrowRight,
  ShieldCheck,
  PackageCheck
} from "lucide-react";
import { getMarketplaceProducts, toggleWishlist, addToCart } from "@/app/actions/customer";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function MarketplacePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingToCartId, setAddingToCartId] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      const res = await getMarketplaceProducts();
      if ('error' in res) toast.error(res.error);
      else setProducts(res.data || []);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const handleToggleWishlist = async (productId: string) => {
    const res = await toggleWishlist(productId);
    if ('error' in res) toast.error(res.error);
    else {
      toast.success(res.action === 'added' ? "Added to wishlist" : "Removed from wishlist");
    }
  };

  const handleAddToCart = async (productId: string) => {
    setAddingToCartId(productId);
    const res = await addToCart(productId, 1);
    setAddingToCartId(null);
    if ('error' in res) toast.error(res.error);
    else {
      toast.success("Added to cart!", {
        action: {
          label: "View Cart",
          onClick: () => window.location.href = "/dashboard/customer/cart"
        }
      });
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50/50 dark:bg-black/50">
      {/* Banner Section - Amazon-like Hero */}
      <div className="relative overflow-hidden bg-zinc-900 border-b border-zinc-800">
        <div className="absolute inset-0 bg-gradient-to-r from-[#00BC7D]/20 to-transparent pointer-events-none" />
        <div className="px-6 lg:px-10 py-12 lg:py-16 relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#00BC7D]/10 rounded-full border border-[#00BC7D]/20">
              <Zap className="w-3.5 h-3.5 text-[#00BC7D] fill-[#00BC7D]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[#00BC7D]">Flash Sale Active</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-black text-white leading-tight">
              Don't just shop. <br />
              <span className="text-[#00BC7D]">Negotiate Your Price.</span>
            </h1>
            <p className="text-zinc-400 text-lg font-medium max-w-lg leading-relaxed">
              Explore thousands of products from certified vendors. Use our AI agent to negotiate prices in real-time.
            </p>
            <div className="flex items-center gap-4 pt-2">
               <div className="flex -space-x-3">
                 {[1,2,3,4].map(i => (
                   <div key={i} className="h-10 w-10 rounded-full border-4 border-zinc-900 bg-zinc-800 flex items-center justify-center text-[10px] font-black">
                     {String.fromCharCode(64 + i)}
                   </div>
                 ))}
               </div>
               <p className="text-xs font-bold text-zinc-500">Joined by 12,000+ smart shoppers this month</p>
            </div>
          </div>
          <div className="hidden md:block w-72 lg:w-96 aspect-square relative">
             <div className="absolute inset-0 bg-[#00BC7D] rounded-[40px] rotate-6 opacity-10 animate-pulse" />
             <div className="absolute inset-0 bg-zinc-800 rounded-[40px] border border-white/5 flex flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="h-20 w-20 bg-[#00BC7D] rounded-3xl flex items-center justify-center shadow-lg shadow-[#00BC7D]/20">
                   <TrendingDown className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-xl font-black text-white">AI Price Match</h3>
                <p className="text-zinc-500 text-sm font-medium italic">"Found this item for 15% less at a nearby vendor. Want to negotiate?"</p>
                <div className="w-full h-1 bg-zinc-700 rounded-full overflow-hidden">
                   <div className="w-3/4 h-full bg-[#00BC7D]" />
                </div>
             </div>
          </div>
        </div>
      </div>

      <div className="p-6 lg:p-10 space-y-10">
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-zinc-900 p-4 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm">
           <div className="flex items-center gap-6 divide-x divide-zinc-100 dark:divide-zinc-800">
             <div className="relative min-w-[300px]">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
               <input 
                 type="text" 
                 placeholder="Search products, brands, categories..." 
                 className="h-12 pl-12 pr-4 w-full bg-zinc-50 dark:bg-zinc-800/50 border-none rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-[#00BC7D] transition-all outline-none"
               />
             </div>
             <div className="pl-6 hidden lg:flex items-center gap-4">
                {["Electronics", "Grocery", "Home", "Fashion"].map(cat => (
                  <button key={cat} className="px-4 py-2 text-xs font-bold text-zinc-500 hover:text-[#00BC7D] transition-colors">{cat}</button>
                ))}
             </div>
           </div>
           <div className="flex items-center gap-3">
             <button className="h-12 px-6 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center gap-2 text-sm font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
               <Filter className="w-4 h-4" />
               Advanced Filters
             </button>
             <Link href="/dashboard/customer/cart" className="h-12 px-6 bg-[#00BC7D] text-white rounded-2xl flex items-center gap-2 text-sm font-black shadow-lg shadow-[#00BC7D]/20 hover:scale-105 transition-all active:scale-95">
               <ShoppingCart className="w-5 h-5 fill-white" />
               Cart
             </Link>
           </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
              <div key={i} className="aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="h-20 w-20 bg-zinc-100 dark:bg-zinc-900 rounded-full flex items-center justify-center text-zinc-300">
              <ShoppingBag size={40} />
            </div>
            <h3 className="text-xl font-bold dark:text-white">Empty Marketplace</h3>
            <p className="text-zinc-500 font-medium max-w-sm">No products have been added yet. Please check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {products.map((product) => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="group bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-[32px] overflow-hidden hover:shadow-2xl hover:shadow-[#00BC7D]/5 transition-all flex flex-col"
              >
                {/* Image Section */}
                <div className="aspect-square relative bg-zinc-50 dark:bg-zinc-800/50 overflow-hidden shrink-0">
                   <div className="absolute inset-0 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                      {product.image_url ? (
                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <ShoppingBag className="w-16 h-16 text-zinc-200 dark:text-zinc-700" />
                      )}
                   </div>
                   
                   {/* Badges */}
                   <div className="absolute top-4 left-4 flex flex-col gap-2">
                      <div className="bg-zinc-900/90 dark:bg-white/90 backdrop-blur px-2.5 py-1 rounded-lg flex items-center gap-1.5 shadow-sm">
                         <ShieldCheck className="w-3 h-3 text-[#00BC7D]" />
                         <span className="text-[9px] font-black uppercase tracking-widest text-[#00BC7D]">Verified</span>
                      </div>
                      <div className="bg-[#00BC7D] px-2.5 py-1 rounded-lg flex items-center gap-1.5 shadow-sm">
                         <Star className="w-3 h-3 text-white fill-white" />
                         <span className="text-[9px] font-black uppercase tracking-widest text-white">Best Seller</span>
                      </div>
                   </div>

                   {/* Wishlist Button */}
                   <button 
                     onClick={() => handleToggleWishlist(product.id)}
                     className="absolute top-4 right-4 h-10 w-10 bg-white dark:bg-zinc-900 rounded-2xl flex items-center justify-center shadow-lg border border-zinc-100 dark:border-zinc-800 text-zinc-400 hover:text-red-500 transition-all hover:scale-110 active:scale-90"
                   >
                     <Star size={18} />
                   </button>

                   {/* Quick View Overlay */}
                   <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button className="px-6 py-2.5 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white rounded-xl text-xs font-black shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-transform active:scale-95">
                        Quick View
                      </button>
                   </div>
                </div>

                {/* Content Section */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                       <span className="text-[10px] font-bold text-[#00BC7D] bg-[#00BC7D]/10 px-2 py-0.5 rounded-md uppercase tracking-widest leading-none">
                         {product.category || "General"}
                       </span>
                       <div className="flex items-center gap-1">
                          <PackageCheck size={10} className="text-zinc-400" />
                          <span className="text-[9px] font-semibold text-zinc-400">In Stock</span>
                       </div>
                    </div>
                    <h3 className="font-bold text-zinc-900 dark:text-white text-base leading-snug truncate group-hover:text-[#00BC7D] transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mt-1">
                      {product.vendor?.business_name || "Official Partner"}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-zinc-50 dark:border-zinc-800/50 flex items-end justify-between">
                     <div>
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-0.5">Starting at</p>
                        <p className="text-2xl font-black text-[#00BC7D]">₹ {product.base_price?.toLocaleString()}</p>
                     </div>
                     <button 
                       onClick={() => handleAddToCart(product.id)}
                       disabled={addingToCartId === product.id}
                       className={cn(
                         "h-11 w-11 rounded-2xl flex items-center justify-center transition-all shadow-md active:scale-95",
                         addingToCartId === product.id ? "bg-zinc-200 dark:bg-zinc-800" : "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:scale-110"
                       )}
                     >
                       {addingToCartId === product.id ? <div className="h-4 w-4 border-2 border-zinc-400 border-t-zinc-600 rounded-full animate-spin" /> : <ShoppingCart size={20} />}
                     </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Floating CTA */}
        <AnimatePresence>
           <motion.div 
             initial={{ y: 100 }}
             animate={{ y: 0 }}
             className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-8 py-4 rounded-[32px] shadow-2xl flex items-center gap-6 border border-white/10 dark:border-zinc-200 backdrop-blur-xl"
           >
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Wanna Negotiate?</span>
                <span className="text-sm font-black">AI Negotiation Active</span>
              </div>
              <div className="h-8 w-px bg-white/10 dark:bg-zinc-200" />
              <Link href="/dashboard/customer/negotiations" className="flex items-center gap-2 group text-sm font-black text-[#00BC7D]">
                Negotiate Multiple
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
           </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
