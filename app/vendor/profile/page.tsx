"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  User, 
  Mail, 
  Building2, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Camera,
  Save,
  Loader2,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function VendorProfilePage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [vendorData, setVendorData] = useState<any>(null);

  // Fetch data on mount
  useEffect(() => {
    // This is a placeholder for fetching real vendor data via an action
    // In a real app, you'd call an action like getVendorProfile()
    setLoading(true);
    setTimeout(() => {
       setVendorData({
         business_name: "Nego Enterprise Solutions",
         email: "verified_vendor@negoai.com",
         phone: "+91 98765 43210",
         address: "102, Innovation Hub, Bangalore, KA",
         gstin: "29AAAAA0000A1Z5",
         role: "Certified Vendor"
       });
       setLoading(false);
    }, 800);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1500));
    toast.success("Profile updated successfully!");
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#00BC7D] animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#00BC7D]">
             <User className="w-5 h-5" />
             <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Profile Center</span>
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">Your Identity</h1>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-md">Manage your business credentials, contact information, and verification status.</p>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* Simple Sidebar / Avatar Section */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[32px] p-8 text-center shadow-sm">
              <div className="relative inline-block mb-6">
                 <div className="w-32 h-32 rounded-[40px] bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center border border-zinc-200 dark:border-zinc-700 overflow-hidden shadow-2xl">
                    <img src="https://avatar.vercel.sh/nego" alt="Avatar" className="w-full h-full object-cover" />
                 </div>
                 <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#00BC7D] text-white rounded-2xl flex items-center justify-center shadow-lg hover:scale-105 transition-all">
                    <Camera className="w-4 h-4" />
                 </button>
              </div>
              
              <div className="space-y-1">
                 <h3 className="text-xl font-bold">{vendorData?.business_name}</h3>
                 <div className="flex items-center justify-center gap-1.5 text-[#00BC7D] text-xs font-bold uppercase tracking-widest">
                    <ShieldCheck className="w-3 h-3" />
                    Verified Partner
                 </div>
              </div>
           </div>

           <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[32px] p-6 space-y-4 shadow-sm">
             <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-2">Account Metrics</h4>
             <div className="space-y-3">
                <div className="flex items-center justify-between px-2">
                   <span className="text-xs text-zinc-500">Trust Score</span>
                   <span className="text-xs font-bold text-[#00BC7D]">9.8 / 10</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                   <div className="h-full bg-[#00BC7D] w-[98%]" />
                </div>
                <div className="flex items-center justify-between px-2 pt-2">
                   <span className="text-xs text-zinc-500">Member Since</span>
                   <span className="text-xs font-bold uppercase">Oct 2025</span>
                </div>
             </div>
           </div>
        </div>

        {/* Main Form Section */}
        <div className="lg:col-span-2">
           <form onSubmit={handleSave} className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[40px] p-8 md:p-10 space-y-8 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Business Name</label>
                    <div className="relative">
                       <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                       <input 
                         defaultValue={vendorData?.business_name}
                         className="w-full h-14 pl-12 pr-4 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-[14px] font-semibold focus:border-[#00BC7D] outline-none transition-all"
                       />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Contact Email</label>
                    <div className="relative">
                       <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                       <input 
                         defaultValue={vendorData?.email}
                         disabled
                         className="w-full h-14 pl-12 pr-4 bg-zinc-100/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-[14px] font-semibold opacity-60 cursor-not-allowed"
                       />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Phone Number</label>
                    <div className="relative">
                       <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                       <input 
                         defaultValue={vendorData?.phone}
                         className="w-full h-14 pl-12 pr-4 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-[14px] font-semibold focus:border-[#00BC7D] outline-none transition-all"
                       />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">GSTIN Number</label>
                    <div className="relative">
                       <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                       <input 
                         defaultValue={vendorData?.gstin}
                         className="w-full h-14 pl-12 pr-4 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-[14px] font-semibold focus:border-[#00BC7D] outline-none transition-all"
                       />
                    </div>
                 </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Business Address</label>
                 <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input 
                      defaultValue={vendorData?.address}
                      className="w-full h-14 pl-12 pr-4 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-[14px] font-semibold focus:border-[#00BC7D] outline-none transition-all"
                    />
                 </div>
              </div>

              <div className="pt-4">
                 <Button 
                   type="submit"
                   disabled={saving}
                   className="h-14 w-full md:w-auto px-10 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-[#00BC7D]/20 transition-all active:scale-95 disabled:opacity-50 border-none"
                 >
                   {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                   {saving ? "SAVING CHANGES..." : "UPDATE PROFILE"}
                 </Button>
              </div>
           </form>
        </div>
      </motion.div>
    </div>
  );
}
