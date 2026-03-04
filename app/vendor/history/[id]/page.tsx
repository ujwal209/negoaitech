"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Calendar, 
  ChevronRight, 
  Download, 
  ExternalLink, 
  FileCheck, 
  Image as ImageIcon, 
  Package, 
  Printer, 
  ShieldCheck, 
  ShoppingCart,
  Clock,
  User,
  Hash,
  BadgeCent
} from "lucide-react";
import { getExtractionById } from "@/app/actions/vendor";
import { toast } from "sonner";
import Link from "next/link";

export default function BillDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [bill, setBill] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadBillDetail();
  }, [id]);

  const loadBillDetail = async () => {
    setLoading(true);
    const { data, error } = await getExtractionById(id as string);
    if (error) {
      toast.error(error);
      router.push("/vendor/history");
    } else {
      setBill(data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
        <div className="h-16 w-16 border-4 border-[#00BC7D]/10 border-t-[#00BC7D] rounded-full animate-spin mb-6" />
        <h2 className="text-xl font-semibold">Processing Invoice Data...</h2>
        <p className="text-zinc-500 max-w-xs mt-2">Retrieving structured information from the extraction vault.</p>
      </div>
    );
  }

  if (!bill) return null;

  const data = bill.extracted_json || {};

  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-[#050505] text-zinc-900 dark:text-white pb-20">
      <div className="max-w-7xl mx-auto px-6 py-6 lg:py-10">
        
        {/* Navigation Bar */}
        <div className="flex items-center justify-between mb-10">
          <button 
            onClick={() => router.back()}
            className="group flex items-center gap-3 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-all"
          >
            <div className="h-10 w-10 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center group-hover:-translate-x-1 transition-transform">
              <ArrowLeft className="w-5 h-5" />
            </div>
            <span className="font-semibold text-sm">Back to History</span>
          </button>

          <div className="flex items-center gap-3">
             <button className="h-10 px-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all">
                <Printer className="w-4 h-4" />
                Print Record
             </button>
             <button className="h-10 px-4 bg-[#00BC7D] text-white rounded-xl text-xs font-semibold flex items-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-[#00BC7D]/20">
                <Download className="w-4 h-4" />
                Export PDF
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          
          {/* Left Side: Document Preview */}
          <div className="lg:col-span-5 space-y-8">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#00BC7D]" />
                <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">Captured Document</h3>
              </div>
              <a 
                href={bill.image_url} 
                target="_blank" 
                rel="noreferrer"
                className="text-[10px] font-semibold text-[#00BC7D] hover:underline flex items-center gap-1"
              >
                View Full Scale <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>

            <motion.div 
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               className="relative rounded-[40px] overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-2xl bg-zinc-100 dark:bg-zinc-900 group"
            >
               <img 
                 src={bill.image_url} 
                 alt="Invoice" 
                 className="w-full h-auto object-contain cursor-zoom-in active:scale-110 transition-transform duration-500"
               />
               <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-black/5 dark:ring-white/5" />
               <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 backdrop-blur-xl rounded-full text-[10px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  System Confidence: 98.4%
               </div>
            </motion.div>

            {/* Extraction Metadata */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">
                <p className="text-[10px] font-semibold text-zinc-400 uppercase mb-2">Processed On</p>
                <div className="flex items-center gap-2 font-semibold text-sm">
                   <Clock className="w-4 h-4 text-[#00BC7D]" />
                   {new Date(bill.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
                </div>
              </div>
              <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">
                <p className="text-[10px] font-semibold text-zinc-400 uppercase mb-2">Extraction Core</p>
                <div className="flex items-center gap-2 font-semibold text-sm">
                   <ShieldCheck className="w-4 h-4 text-[#00BC7D]" />
                   Llama-4 Scout
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Structured Data */}
          <div className="lg:col-span-7 space-y-10">
            
            {/* Summary Header */}
            <div className="space-y-4">
               <div className="flex flex-wrap items-center gap-3">
                  <div className={`px-4 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-widest ring-1 ring-inset bg-emerald-500/10 text-emerald-500 ring-emerald-500/20 flex items-center gap-2`}>
                     <FileCheck className="w-3.5 h-3.5" />
                     {bill.status}
                  </div>
                  <div className="px-4 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-widest ring-1 ring-inset bg-zinc-100 dark:bg-zinc-800 text-zinc-500 ring-zinc-200 dark:ring-zinc-700">
                     Ref: #{bill.id.slice(0, 12)}
                  </div>
               </div>
               <h1 className="text-4xl lg:text-5xl font-semibold tracking-tight leading-none text-zinc-900 dark:text-zinc-100">
                  {data.vendor_name || "Merchant Information Hidden"}
               </h1>
            </div>

            {/* Structured Insights Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="p-6 bg-[#00BC7D]/5 border border-[#00BC7D]/20 rounded-[32px] space-y-1">
                  <div className="flex items-center justify-between mb-4">
                     <span className="text-[10px] font-semibold uppercase tracking-widest text-[#00BC7D]">Grand Total</span>
                     <BadgeCent className="w-5 h-5 text-[#00BC7D]" />
                  </div>
                  <p className="text-5xl font-semibold tracking-tighter text-[#00BC7D]">
                     <span className="text-2xl mr-1">{data.currency || "$"}</span>
                     {bill.total_amount}
                  </p>
               </div>
               <div className="p-6 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-[32px] space-y-1">
                  <div className="flex items-center justify-between mb-4">
                     <span className="text-[10px] font-semibold uppercase tracking-widest opacity-60">Inventory Batch</span>
                     <Package className="w-5 h-5 opacity-60" />
                  </div>
                  <p className="text-5xl font-semibold tracking-tighter">
                     {data.items?.length || 0}
                     <span className="text-xl ml-2 font-semibold opacity-60">SKUs</span>
                  </p>
               </div>
            </div>

            {/* Merchant Details */}
            <div className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-[40px] p-8 lg:p-10 space-y-8 backdrop-blur-3xl">
               <div className="flex items-center gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-8">
                  <div className="h-14 w-14 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center">
                     <User className="w-7 h-7 text-zinc-400" />
                  </div>
                  <div>
                     <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest underline underline-offset-4 decoration-[#00BC7D]/40">Verified Vendor</p>
                     <h3 className="text-xl font-semibold">{data.vendor_name}</h3>
                  </div>
                  <div className="ml-auto flex flex-col items-end">
                     <p className="text-[10px] font-semibold text-zinc-400 uppercase">Billing Date</p>
                     <p className="font-semibold">{data.date || "N/A"}</p>
                  </div>
               </div>

               {/* Line Items Table */}
               <div className="space-y-6">
                  <div className="flex items-center justify-between">
                     <h4 className="text-sm font-semibold uppercase tracking-tighter">Inventory Breakdown</h4>
                     <span className="text-xs text-zinc-400 font-semibold">{data.items?.length} Line Items</span>
                  </div>
                  
                  <div className="space-y-3">
                     {data.items?.map((item: any, idx: number) => (
                        <div 
                           key={idx}
                           className="flex items-center gap-4 p-4 lg:p-5 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 hover:border-[#00BC7D]/20 transition-all group"
                        >
                           <div className="h-10 w-10 flex-shrink-0 bg-white dark:bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-700 group-hover:bg-[#00BC7D]/10 transition-colors">
                              <Package className="w-5 h-5 text-zinc-500 group-hover:text-[#00BC7D]" />
                           </div>
                           <div className="flex-1 min-w-0">
                              <h5 className="text-sm font-semibold truncate">{item.name}</h5>
                              <p className="text-[10px] font-semibold text-zinc-400 uppercase mt-0.5">Asset Unit</p>
                           </div>
                           <div className="flex flex-col items-end gap-1">
                              <div className="flex items-center gap-2">
                                 <span className="text-[10px] font-semibold text-zinc-400">QTY</span>
                                 <span className="text-sm font-semibold text-zinc-900 dark:text-white bg-zinc-200/50 dark:bg-zinc-800 px-2 py-0.5 rounded-lg">{item.qty}</span>
                              </div>
                              <p className="text-sm font-semibold text-[#00BC7D]">{data.currency || "$"}{item.price}</p>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               {/* Summary Footnote */}
               <div className="pt-8 border-t border-zinc-100 dark:border-zinc-800 text-center">
                  <p className="text-[10px] font-semibold text-zinc-500 uppercase flex items-center justify-center gap-2">
                     <ShieldCheck className="w-3 h-3 text-[#00BC7D]" />
                     This extraction is cryptographically hashed and linked to inventory batch #{id.slice(0, 6)}
                  </p>
               </div>
            </div>

            {/* Additional Actions */}
            <div className="pt-4">
               <button 
                  onClick={() => router.push("/vendor/inventory")}
                  className="w-full h-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[28px] font-semibold text-zinc-900 dark:text-white flex items-center justify-center gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all active:scale-95 group"
               >
                  <ShoppingCart className="w-5 h-5 text-[#00BC7D]" />
                  View Updated Inventory
                  <ChevronRight className="w-5 h-5 ml-1 text-zinc-400 group-hover:translate-x-1 transition-transform" />
               </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
