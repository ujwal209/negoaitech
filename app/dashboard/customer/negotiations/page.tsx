"use client";

import React, { useState, useEffect } from "react";
import { MessageSquare, TrendingUp, ChevronRight, Zap, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCustomerNegotiations } from "@/app/actions/customer";
import { toast } from "sonner";
import Link from "next/link";

export default function NegotiationsPage() {
  const [negotiations, setNegotiations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNegos = async () => {
      setLoading(true);
      const res = await getCustomerNegotiations();
      if ('error' in res) toast.error(res.error);
      else setNegotiations(res.data || []);
      setLoading(false);
    };
    fetchNegos();
  }, []);

  const totalSaved = negotiations
    .filter(n => n.status === 'accepted' || n.status === 'completed')
    .reduce((acc, curr) => acc + (Number(curr.initial_price) - Number(curr.proposed_price)), 0);

  const successfulDeals = negotiations.filter(n => n.status === 'accepted' || n.status === 'completed').length;

  return (
    <div className="p-6 lg:p-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">Negotiations</h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium">Track your active deals and price negotiations.</p>
        </div>
        <Link href="/dashboard/customer/marketplace" className="h-12 px-8 bg-[#00BC7D] text-white rounded-2xl font-bold text-sm shadow-lg shadow-[#00BC7D]/20 hover:scale-105 transition-transform active:scale-95 flex items-center gap-2">
          <Zap className="w-4 h-4 fill-white" />
          Start New Negotiation
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-28 bg-zinc-100 dark:bg-zinc-900 rounded-[32px] animate-pulse" />
          ))}
        </div>
      ) : negotiations.length === 0 ? (
        <div className="p-20 text-center border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[40px]">
           <MessageSquare className="w-12 h-12 mx-auto mb-4 text-zinc-300" />
           <p className="text-zinc-500 font-medium">No active negotiations found. Explore the marketplace to find deals.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {negotiations.map((neg) => (
            <div key={neg.id} className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-[32px] p-2 hover:shadow-lg transition-all group border-l-4 border-l-[#00BC7D]">
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-5">
                  <div className="h-14 w-14 bg-zinc-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center shrink-0 border border-zinc-100 dark:border-zinc-700">
                    {neg.product?.image_url ? (
                      <img src={neg.product.image_url} alt="" className="w-full h-full object-cover rounded-2xl" />
                    ) : (
                      <Target className="w-7 h-7 text-zinc-400 group-hover:text-[#00BC7D] transition-colors" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black bg-[#00BC7D]/10 text-[#00BC7D] px-2 py-0.5 rounded-full uppercase tracking-widest">{neg.id.slice(0, 8)}</span>
                      <span className="text-[10px] font-black bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-2 py-0.5 rounded-full uppercase tracking-widest">{neg.type}</span>
                    </div>
                    <h3 className="text-xl font-bold dark:text-white truncate max-w-[200px] md:max-w-none">{neg.product?.name}</h3>
                    <p className="text-xs font-bold text-zinc-400 uppercase mt-1 tracking-widest">{neg.vendor?.business_name}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-8 md:gap-12">
                   <div className="text-center md:text-left">
                     <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">List Price</p>
                     <p className="text-lg font-black text-zinc-400 line-through">₹ {Number(neg.initial_price).toLocaleString()}</p>
                   </div>
                   <div className="text-center md:text-left">
                     <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Negotiated</p>
                     <p className="text-2xl font-black text-[#00BC7D]">₹ {Number(neg.proposed_price).toLocaleString()}</p>
                   </div>
                   <div className="text-center md:text-left min-w-[100px]">
                     <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Status</p>
                     <span className={cn(
                       "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest",
                       neg.status === 'accepted' || neg.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' : 
                       neg.status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'
                     )}>
                       {neg.status}
                     </span>
                   </div>
                   <button className="h-12 w-12 bg-zinc-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center hover:bg-[#00BC7D] hover:text-white transition-all group/btn mx-auto md:mx-0">
                      <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                   </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Analytics Intro */}
      <div className="bg-zinc-900 dark:bg-[#0F0F0F] rounded-[40px] p-8 lg:p-12 text-white relative overflow-hidden">
         <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
               <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#00BC7D]/20 rounded-full">
                  <TrendingUp className="w-4 h-4 text-[#00BC7D]" />
                  <span className="text-xs font-black uppercase tracking-widest text-[#00BC7D]">Negotiation Intelligence</span>
               </div>
               <h2 className="text-4xl lg:text-5xl font-black leading-tight">Total Savings: <span className="text-[#00BC7D]">₹ {totalSaved.toLocaleString()}</span></h2>
               <p className="text-zinc-400 font-medium text-lg leading-relaxed">
                 Our AI-powered negotiation agent analysis ensures you always get the best possible price by leveraging market trends and vendor history.
               </p>
               <div className="flex flex-wrap gap-4 pt-4">
                  <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-md">
                     <p className="text-2xl font-black mb-1">₹ {(totalSaved / 1000).toFixed(1)}k</p>
                     <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Savings Growth</p>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-md">
                     <p className="text-2xl font-black mb-1">{successfulDeals}</p>
                     <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Successful Deals</p>
                  </div>
               </div>
            </div>
            <div className="relative aspect-square flex items-center justify-center">
               <div className="absolute inset-0 bg-gradient-to-tr from-[#00BC7D]/40 to-transparent rounded-full blur-[100px]" />
               <div className="w-full max-w-sm aspect-square bg-zinc-800/50 backdrop-blur-2xl border border-white/10 rounded-full flex flex-col items-center justify-center text-center p-12 border-dashed">
                  <MessageSquare className="w-16 h-16 text-[#00BC7D] mb-6 animate-bounce" />
                  <p className="text-zinc-300 font-medium italic">"Ready to start another negotiation? I can help you save even more."</p>
                  <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-[#00BC7D]">AI Agent Active</p>
               </div>
            </div>
         </div>
         <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-[#00BC7D]/5 rounded-full blur-[120px] -mr-[10%] -mt-[10%]" />
      </div>
    </div>
  );
}
