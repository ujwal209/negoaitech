"use client";

import React, { useState } from "react";
import { 
  Truck, 
  User, 
  Mail, 
  Building2, 
  MapPin, 
  Fingerprint, 
  ArrowRight,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  UploadCloud,
  ArrowLeft,
  Image as ImageIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { onboardEntity } from "@/app/actions/admin";
import { toast } from "sonner";
import Link from "next/link";
import dynamic from "next/dynamic";
import { CldUploadWidget } from "next-cloudinary";

const MapPicker = dynamic(() => import("@/components/onboarding/MapPicker"), { 
  ssr: false,
  loading: () => <div className="h-[300px] w-full bg-zinc-100 dark:bg-zinc-900 animate-pulse rounded-2xl flex items-center justify-center text-zinc-400 font-semibold text-sm">Loading map...</div>
});

export default function OnboardDealerPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [location, setLocation] = useState({ lat: 0, lng: 0 });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    const data = {
      email: formData.get("email") as string,
      role: 'dealer' as const,
      full_name: formData.get("fullName") as string,
      business_name: formData.get("businessName") as string,
      owner_name: formData.get("ownerName") as string,
      gstin: formData.get("gstin") as string,
      shop_address: formData.get("shopAddress") as string,
      latitude: location.lat,
      longitude: location.lng,
      avatar_url: avatarUrl || undefined
    };

    const res = await onboardEntity(data);
    
    if (res.success) {
      setSuccess(res.tempPassword || "Account created successfully.");
      toast.success("Dealer account created successfully!");
    } else {
      toast.error(res.error || "Failed to create dealer account");
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="p-6 lg:p-10 flex items-center justify-center min-h-[80vh]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full backdrop-blur-xl bg-white/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-10 rounded-3xl text-center shadow-xl"
        >
          <div className="h-20 w-20 bg-[#00BC7D]/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-[#00BC7D]" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Dealer Account Active</h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-8">
            The new dealer has been successfully added to the platform.
          </p>
          
          <div className="p-6 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-left mb-8">
            <p className="text-xs font-semibold text-zinc-400 mb-2">Temporary Password</p>
            <code className="text-lg font-mono font-bold text-[#00BC7D] break-all">{success}</code>
          </div>

          <div className="flex flex-col gap-3">
            <Link href="/admin/dealers" className="h-12 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold flex items-center justify-center transition-all hover:opacity-90 active:scale-95">
              View All Dealers
            </Link>
            <button onClick={() => setSuccess(null)} className="h-12 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-2xl font-bold flex items-center justify-center transition-all hover:bg-zinc-200 dark:hover:bg-zinc-700 active:scale-95">
              Add Another Dealer
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-12 max-w-[1600px] mx-auto space-y-12 font-sans">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-zinc-100 dark:border-zinc-800">
        <div className="space-y-4">
          <Link href="/admin/dealers" className="flex items-center gap-2 text-sm font-semibold text-zinc-500 hover:text-[#00BC7D] transition-colors">
            <ArrowLeft size={16} /> Back to Dealers
          </Link>
          <div className="flex items-center gap-4">
             <div className="h-16 w-16 bg-[#00BC7D]/10 rounded-2xl flex items-center justify-center text-[#00BC7D]">
                <Truck size={32} />
             </div>
             <div>
                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Add New Dealer</h1>
                <p className="text-zinc-500 mt-1">Create a new regional dealer account for the platform.</p>
             </div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 rounded-xl text-sm font-semibold">
          <ShieldCheck size={16} className="text-[#00BC7D]" />
          Admin Access
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Aspect: Identification & Location */}
        <div className="lg:col-span-4 lg:col-start-1 space-y-8">
          <div className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-8 rounded-3xl shadow-sm space-y-6">
            <div className="flex items-center justify-between">
               <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">Profile Image</h4>
            </div>
            
            <CldUploadWidget 
              uploadPreset="ml_default"
              onSuccess={(result: any) => setAvatarUrl(result.info.secure_url)}
            >
              {({ open }) => (
                <button 
                  onClick={() => open()}
                  type="button" 
                  className="w-full h-56 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl flex flex-col items-center justify-center hover:border-[#00BC7D]/50 hover:bg-[#00BC7D]/5 transition-all group relative overflow-hidden bg-zinc-50 dark:bg-zinc-950/50"
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Dealer" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="text-center space-y-3">
                      <div className="h-12 w-12 bg-white dark:bg-zinc-900 rounded-xl flex items-center justify-center mx-auto group-hover:bg-[#00BC7D] group-hover:text-white shadow-sm transition-all duration-300">
                         <UploadCloud className="w-5 h-5 text-zinc-400 group-hover:text-white" />
                      </div>
                      <span className="text-sm font-medium text-zinc-500 block px-6">Upload official company logo</span>
                    </div>
                  )}
                </button>
              )}
            </CldUploadWidget>
          </div>

          <div className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-8 rounded-3xl shadow-sm space-y-6">
             <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">Business Location</h4>
                <MapPin size={16} className="text-zinc-400" />
             </div>
             <MapPicker onLocationSelect={(lat, lng) => setLocation({ lat, lng })} />
          </div>
        </div>

        {/* Right Aspect: Business Details */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-8 lg:p-10 rounded-3xl shadow-sm grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
            
            <div className="col-span-2 pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Business Details</h3>
            </div>

            <div className="space-y-2 col-span-2 md:col-span-1">
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Business Name</label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input required name="businessName" placeholder="e.g. Acme Distribution" className="w-full h-12 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
              </div>
            </div>

            <div className="space-y-2 col-span-2 md:col-span-1">
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Owner Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input required name="ownerName" placeholder="Jane Doe" className="w-full h-12 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
              </div>
            </div>

            <div className="space-y-2 col-span-2 md:col-span-1">
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Work Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input required type="email" name="email" placeholder="dealer@company.com" className="w-full h-12 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
              </div>
            </div>

            <div className="space-y-2 col-span-2 md:col-span-1">
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">GSTIN / Tax ID</label>
              <div className="relative">
                <Fingerprint className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input required name="gstin" placeholder="Enter Registration Number" className="w-full h-12 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
              </div>
            </div>

            <div className="space-y-2 col-span-2 md:col-span-1">
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Platform Display Name</label>
              <div className="relative">
                <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input required name="fullName" placeholder="Internal tracking name" className="w-full h-12 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
              </div>
            </div>

            <div className="space-y-2 col-span-2">
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Full Address</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3.5 text-zinc-400" size={18} />
                <textarea required name="shopAddress" rows={4} placeholder="Complete physical address..." className="w-full pt-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all resize-none outline-none"></textarea>
              </div>
            </div>

            <div className="col-span-2 pt-6">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full h-14 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-xl font-bold text-base transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    Create Dealer Account <ArrowRight size={20} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
