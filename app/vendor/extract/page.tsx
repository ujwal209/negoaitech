"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileScan, Upload, ArrowRight, Package, CheckCircle, AlertCircle, ShoppingCart,Sparkles  } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { saveExtractionAction, confirmAndAddToInventoryAction } from "@/app/actions/vendor";

type ExtractionData = {
  vendor_name?: string;
  date?: string;
  items?: { name: string; qty: number; price: number }[];
  total_amount?: number;
  currency?: string;
};

export default function BillExtractionPage() {
  const [step, setStep] = useState<"upload" | "extracting" | "results">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [extractedData, setExtractedData] = useState<ExtractionData | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleUploadSuccess = (result: any) => {
    const url = result?.info?.secure_url;
    if (url) {
      setImageUrl(url);
      processBill(url);
    } else {
      toast.error("Cloudinary upload failed.");
    }
  };

  const [extractionId, setExtractionId] = useState<string | null>(null);

  const processBill = async (url: string) => {
    setStep("extracting");
    const toastId = toast.loading("Llama-4 is analyzing your invoice...");

    try {
      const response = await fetch("/api/extract-bill", {
        method: "POST",
        body: JSON.stringify({ imageUrl: url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to extract info");
      }

      setExtractedData(data);
      
      // Save initial extraction record
      const saveRes = await saveExtractionAction(data, url);
      if (saveRes.success) {
        setExtractionId(saveRes.extractionId);
      }

      toast.success("Extraction complete! Verify details below.", { id: toastId });
      setStep("results");
    } catch (err: any) {
      toast.error(err.message || "Extraction interrupted.", { id: toastId });
      setStep("upload");
    }
  };

  const handleConfirm = async () => {
    if (!extractedData || !extractedData.items || !extractionId) return;
    setLoading(true);
    const toastId = toast.loading("Syncing with inventory...");

    try {
      const res = await confirmAndAddToInventoryAction(extractionId, extractedData.items);
      if (res.error) throw new Error(res.error);

      toast.success("Inventory updated successfully!", { id: toastId });
      router.push("/vendor/inventory");
    } catch (err: any) {
      toast.error(err.message || "Failed to update inventory.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-[#050505] text-zinc-900 dark:text-white pb-20">
      <div className="max-w-6xl mx-auto px-6 py-10">
        
        {/* Progress Display */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg transition-colors ${step === 'upload' ? 'bg-[#00BC7D]/10' : 'bg-[#00BC7D]'}`}>
              <FileScan className={`w-6 h-6 ${step === 'upload' ? 'text-[#00BC7D]' : 'text-white'}`} />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">Bill Extraction</h1>
          </div>
          <p className="text-zinc-500 dark:text-zinc-400">Automate your inventory stock-up using Llama-4 AI.</p>
        </div>

        <AnimatePresence mode="wait">
          {step === "upload" && (
            <motion.div 
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-[500px]"
            >
              <CldUploadWidget 
                uploadPreset="ml_default" // Correct matching preset
                onSuccess={handleUploadSuccess}
              >
                {({ open }) => (
                  <button 
                    onClick={() => open()}
                    className="group relative flex flex-col items-center justify-center w-full max-w-2xl min-h-[400px] bg-white dark:bg-zinc-900/40 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[40px] hover:border-[#00BC7D] dark:hover:border-[#00BC7D] transition-all hover:bg-zinc-50 dark:hover:bg-zinc-800/20 backdrop-blur-xl"
                  >
                    <div className="flex flex-col items-center gap-6">
                      <div className="h-24 w-24 bg-[#00BC7D]/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-500 ring-8 ring-[#00BC7D]/5">
                        <Upload className="w-10 h-10 text-[#00BC7D]" />
                      </div>
                      <div className="space-y-1 text-center">
                        <h2 className="text-2xl font-medium tracking-tight">Drop your invoice here</h2>
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm">Supported formats: JPG, PNG, PDF (Up to 10MB)</p>
                      </div>
                    </div>
                  </button>
                )}
              </CldUploadWidget>
            </motion.div>
          )}

          {step === "extracting" && (
            <motion.div 
              key="extracting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-[500px] text-center"
            >
              <div className="relative h-40 w-40 mb-12">
                <motion.div 
                   className="absolute inset-0 border-4 border-[#00BC7D]/10 rounded-full"
                />
                <motion.div 
                   initial={{ pathLength: 0 }}
                   animate={{ pathLength: 1 }}
                   transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                   className="absolute inset-0 border-4 border-[#00BC7D] rounded-full border-t-transparent animate-spin"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                   <Sparkles className="w-12 h-12 text-[#00BC7D] animate-pulse" />
                </div>
              </div>
              <h2 className="text-2xl font-semibold mb-3">Llama-4 is thinking...</h2>
              <p className="text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">Digitizing your invoice into structured inventory data in real-time.</p>
            </motion.div>
          )}

          {step === "results" && extractedData && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start"
            >
              {/* Left: Original Preview - Sticky on desktop only */}
              <div className="lg:sticky lg:top-10 space-y-6 order-2 lg:order-1">
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-xs font-medium uppercase tracking-widest text-zinc-400">Source Document</h3>
                  <div className="flex items-center gap-2 text-[10px] font-medium text-[#00BC7D] bg-[#00BC7D]/10 px-3 py-1 rounded-full">
                    <CheckCircle className="w-3 h-3" />
                    Digitized
                  </div>
                </div>
                <div className="relative rounded-[24px] lg:rounded-[32px] overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-2xl bg-zinc-100 dark:bg-zinc-900 group">
                  <img 
                    src={imageUrl} 
                    alt="Original Invoice" 
                    className="w-full h-auto object-contain max-h-[500px] lg:max-h-none lg:aspect-[4/5]"
                  />
                  <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-black/5 dark:ring-white/5" />
                  
                  {/* Zoom Overlay for Mobile */}
                  <div className="lg:hidden absolute bottom-4 right-4 p-2 bg-black/60 backdrop-blur-md rounded-lg text-white text-[10px] font-medium">
                    Tap to expand
                  </div>
                </div>
              </div>

              {/* Right: Extracted Form */}
              <div className="space-y-6 lg:space-y-8 order-1 lg:order-2">
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-xs font-medium uppercase tracking-widest text-zinc-400">Extracted Schema</h3>
                </div>

                <div className="backdrop-blur-xl bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-zinc-800 rounded-[24px] lg:rounded-[32px] p-5 lg:p-8 shadow-sm space-y-6 lg:space-y-8">
                  {/* General Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-medium uppercase text-zinc-400 ml-1">Vendor Name</label>
                      <input 
                        type="text" 
                        defaultValue={extractedData.vendor_name}
                        className="w-full bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold focus:border-[#00BC7D] focus:ring-1 focus:ring-[#00BC7D] outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-medium uppercase text-zinc-400 ml-1">Invoice Date</label>
                      <input 
                        type="text" 
                        defaultValue={extractedData.date}
                        className="w-full bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold focus:border-[#00BC7D] focus:ring-1 focus:ring-[#00BC7D] outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-medium uppercase text-zinc-400 ml-1">Extracted Line Items</label>
                    <div className="space-y-3 max-h-[300px] lg:max-h-none overflow-y-auto pr-1 custom-scrollbar">
                      {extractedData.items?.map((item, idx) => (
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex flex-wrap sm:flex-nowrap items-center gap-3 lg:gap-4 p-3 lg:p-4 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 group"
                        >
                          <div className="h-9 w-9 lg:h-10 lg:w-10 flex-shrink-0 bg-[#00BC7D]/10 rounded-xl flex items-center justify-center">
                            <Package className="w-4 h-4 lg:w-5 lg:h-5 text-[#00BC7D]" />
                          </div>
                          <div className="flex-1 min-w-[120px]">
                            <input type="text" defaultValue={item.name} className="bg-transparent border-none p-0 text-sm font-medium w-full focus:ring-0 truncate" title={item.name} />
                          </div>
                          <div className="flex items-center gap-2 bg-zinc-200/30 dark:bg-zinc-800 px-2 py-1 rounded-lg">
                            <span className="text-[9px] text-zinc-500 font-semibold tracking-tighter">QTY</span>
                            <input type="number" defaultValue={item.qty} className="w-8 bg-transparent border-none p-0 text-xs font-semibold text-center focus:ring-0" />
                          </div>
                          <div className="text-sm font-semibold text-[#00BC7D] ml-auto">
                             {extractedData.currency || "$"} {item.price}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-medium uppercase text-zinc-400 mb-1">Total Amount</p>
                      <p className="text-3xl lg:text-4xl font-semibold tracking-tight">{extractedData.currency || "$"} {extractedData.total_amount}</p>
                    </div>
                    <div className="sm:text-right">
                       <button 
                         onClick={() => setStep("upload")}
                         className="text-xs font-medium text-zinc-500 hover:text-red-500 transition-colors underline underline-offset-4"
                       >
                         Discard & Retry
                       </button>
                    </div>
                  </div>

                  {/* Footer Action */}
                  <button 
                    onClick={handleConfirm}
                    disabled={loading}
                    className="w-full h-14 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-2xl font-semibold transition-all flex items-center justify-center gap-3 shadow-2xl shadow-[#00BC7D]/30 active:scale-95 disabled:opacity-50"
                  >
                    {loading ? (
                       <RefreshCcw className="w-6 h-6 animate-spin" />
                    ) : (
                      <>
                        <ShoppingCart className="w-5 h-5" />
                        Confirm Inventory Update
                      </>
                    )}
                  </button>
                </div>
                
                <div className="p-5 lg:p-6 bg-amber-500/5 border border-amber-500/10 rounded-[20px] lg:rounded-2xl flex items-start gap-4">
                  <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] lg:text-xs text-amber-500/80 leading-relaxed font-medium">
                    Review extracted line items for categorical accuracy. Large variations in nomenclature can occur due to document clarity.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}


