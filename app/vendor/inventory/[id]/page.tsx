"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Save, 
  Package, 
  Tag, 
  Layers, 
  IndianRupee, 
  AlertTriangle,
  Image as ImageIcon,
  CheckCircle2,
  Trash2,
  RefreshCcw,
  Plus
} from "lucide-react";
import { getInventoryItemByIdAction, updateInventoryItemAction, deleteInventoryItemAction } from "@/app/actions/vendor";
import { toast } from "sonner";
import Link from "next/link";
import { CldUploadWidget } from "next-cloudinary";

export default function EditInventoryPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    avatar_url: "",
    quantity: 0,
    cost_price: 0,
    reorder_level: 10,
    unit: "unit"
  });

  useEffect(() => {
    if (id) loadItem();
  }, [id]);

  const loadItem = async () => {
    setLoading(true);
    const { data, error } = await getInventoryItemByIdAction(id as string);
    if (error) {
      toast.error(error);
      router.push("/vendor/inventory");
    } else if (data) {
      setFormData({
        name: data.product?.name || "",
        avatar_url: data.product?.image_url || data.product?.avatar_url || "",
        quantity: data.quantity_available || 0,
        cost_price: data.cost_price || 0,
        reorder_level: data.reorder_level || 10,
        unit: data.unit || "unit"
      });
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const toastId = toast.loading("Saving changes to vault...");
    
    const res = await updateInventoryItemAction(id as string, formData);
    
    if (res.success) {
      toast.success("Inventory updated.", { id: toastId });
      router.push("/vendor/inventory");
    } else {
      toast.error(res.error || "Failed to update.", { id: toastId });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-[#050505] text-zinc-500">
        <RefreshCcw className="w-8 h-8 animate-spin mb-4 text-[#00BC7D]" />
        <p className="text-sm font-medium tracking-wide font-semibold">Synchronizing with registry...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#050505] text-zinc-900 dark:text-zinc-100 pb-20">
      <div className="max-w-4xl mx-auto px-6 py-10">
        
        {/* Navigation */}
        <div className="flex items-center justify-between mb-10">
          <button 
            onClick={() => router.back()}
            className="group flex items-center gap-3 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-all"
          >
            <div className="h-10 w-10 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center group-hover:-translate-x-1 transition-transform">
              <ArrowLeft className="w-5 h-5" />
            </div>
            <span className="text-sm font-semibold">Back to Inventory</span>
          </button>

          <div className="flex items-center gap-3">
             <div className="px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Registry ID: {typeof id === 'string' ? id.slice(0, 8).toUpperCase() : ''}
             </div>
          </div>
        </div>

        {/* Page Header */}
        <div className="mb-12">
           <h1 className="text-3xl font-semibold tracking-tight mb-2">Item Management</h1>
           <p className="text-zinc-500 text-sm">Update product identity, stock levels, and procurement metrics.</p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Identity Section */}
          <div className="lg:col-span-4 space-y-6">
             <div className="flex flex-col items-center p-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[32px] text-center">
                <div className="relative group mb-6">
                   <div className="h-32 w-32 rounded-3xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border-2 border-zinc-200 dark:border-zinc-700 shadow-xl transition-all group-hover:border-[#00BC7D]/50">
                      {formData.avatar_url ? (
                        <img src={formData.avatar_url} alt="Product" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-10 h-10 text-zinc-300" />
                        </div>
                      )}
                   </div>
                </div>
                <h3 className="text-lg font-semibold truncate w-full px-2 mb-1">{formData.name || "Unnamed Asset"}</h3>
                <div className="flex flex-col gap-2 w-full mt-4">
                  <CldUploadWidget 
                    uploadPreset="ml_default" 
                    onSuccess={(result: any) => {
                      const url = result?.info?.secure_url;
                      if (url) {
                        setFormData(prev => ({ ...prev, avatar_url: url }));
                        toast.success("Identity image updated locally. Commit to save.");
                      }
                    }}
                  >
                    {({ open }) => (
                      <button 
                        type="button"
                        onClick={() => open()}
                        className="w-full h-11 bg-zinc-100 dark:bg-zinc-800 hover:bg-[#00BC7D]/10 hover:text-[#00BC7D] border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-95"
                      >
                        <ImageIcon className="w-4 h-4" />
                        Update Profile Image
                      </button>
                    )}
                  </CldUploadWidget>
                  <p className="text-[10px] font-semibold text-[#00BC7D] uppercase tracking-widest bg-[#00BC7D]/10 px-3 py-1 rounded-full w-fit mx-auto">Digitized Identity</p>
                </div>
             </div>

             <div className="p-6 bg-amber-500/5 border border-amber-500/10 rounded-2xl flex items-start gap-3">
               <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
               <p className="text-[11px] text-amber-600/80 leading-relaxed font-medium">Changing product identity affects all historical extraction records linked to this registry item.</p>
             </div>
          </div>

          {/* Form Fields Section */}
          <div className="lg:col-span-8 space-y-8">
             <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[32px] p-8 shadow-sm space-y-8">
                
                {/* Basic Info */}
                <div className="space-y-6">
                   <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 ml-1">Official Name</label>
                        <input 
                          type="text" 
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          placeholder="e.g., Premium Wireless Earbuds"
                          className="w-full h-12 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 text-sm font-medium outline-none focus:border-[#00BC7D] transition-all"
                        />
                      </div>

                   </div>

                   <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 ml-1">Stock Level</label>
                        <div className="relative">
                          <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                          <input 
                            type="number" 
                            required
                            value={formData.quantity}
                            onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                            className="w-full h-12 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-12 pr-4 text-sm font-bold outline-none focus:border-[#00BC7D] transition-all"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 ml-1">Asset Unit</label>
                        <div className="relative">
                          <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                          <input 
                            type="text" 
                            required
                            value={formData.unit}
                            onChange={(e) => setFormData({...formData, unit: e.target.value})}
                            placeholder="pcs, kg, box"
                            className="w-full h-12 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-12 pr-4 text-sm font-medium outline-none focus:border-[#00BC7D] transition-all"
                          />
                        </div>
                      </div>
                      <div className="space-y-2 col-span-2 lg:col-span-1">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 ml-1">Cost Price (INR)</label>
                        <div className="relative">
                          <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00BC7D]" />
                          <input 
                            type="number" 
                            step="0.01"
                            required
                            value={formData.cost_price}
                            onChange={(e) => setFormData({...formData, cost_price: parseFloat(e.target.value) || 0})}
                            className="w-full h-12 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-12 pr-4 text-sm font-bold text-[#00BC7D] outline-none focus:border-[#00BC7D] transition-all"
                          />
                        </div>
                      </div>
                   </div>

                   <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800">
                      <div className="space-y-2 max-w-xs">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 ml-1">Auto-Replenish Alert</label>
                        <div className="flex items-center gap-3">
                           <input 
                             type="number" 
                             value={formData.reorder_level}
                             onChange={(e) => setFormData({...formData, reorder_level: parseInt(e.target.value) || 0})}
                             className="w-24 h-11 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 text-sm font-semibold outline-none focus:border-[#00BC7D]"
                           />
                           <span className="text-xs text-zinc-500 font-medium">Notify when stock hits this level</span>
                        </div>
                      </div>
                   </div>
                </div>
             </div>

             {/* Footer Actions */}
             <div className="flex items-center gap-4">
                <button 
                  type="submit"
                  disabled={saving}
                  className="flex-1 h-14 bg-[#00BC7D] hover:bg-[#00a86d] text-white rounded-2xl font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#00BC7D]/20 active:scale-[0.98] disabled:opacity-50"
                >
                  {saving ? <RefreshCcw className="w-5 h-5 animate-spin" /> : (
                    <>
                      <Save className="w-5 h-5" />
                      Commit Changes
                    </>
                  )}
                </button>
                <Link 
                  href="/vendor/inventory"
                  className="h-14 px-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl font-semibold flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all text-zinc-500"
                >
                  Cancel
                </Link>
             </div>
          </div>
        </form>
      </div>
    </div>
  );
}
