"use client";

import React, { useState, useEffect } from "react";
import { User, Mail, Phone, MapPin, Shield, Edit3, CheckCircle } from "lucide-react";
import { getCustomerProfile } from "@/app/actions/auth";
import { toast } from "sonner";

export default function ProfilePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      const res = await getCustomerProfile();
      if (!res) toast.error("Failed to load profile");
      else setData(res);
      setLoading(false);
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="p-6 lg:p-10 space-y-8 animate-pulse">
        <div className="h-20 bg-zinc-100 dark:bg-zinc-900 rounded-3xl w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="h-64 bg-zinc-100 dark:bg-zinc-900 rounded-[32px]" />
          <div className="md:col-span-2 h-96 bg-zinc-100 dark:bg-zinc-900 rounded-[32px]" />
        </div>
      </div>
    );
  }

  const { profile, customer } = data || {};

  return (
    <div className="p-6 lg:p-10 space-y-10 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">My Profile</h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium">Manage your personal information and account security.</p>
        </div>
        <button className="h-11 px-6 bg-[#00BC7D] text-white rounded-xl font-bold text-sm shadow-md hover:scale-105 transition-all shadow-[#00BC7D]/20 active:scale-95 flex items-center gap-2">
          <Edit3 className="w-4 h-4" />
          Edit Profile
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-[32px] p-8 text-center space-y-4">
             <div className="relative inline-block mx-auto">
                <div className="h-32 w-32 rounded-[40px] bg-zinc-100 dark:bg-zinc-800 border-4 border-white dark:border-zinc-900 shadow-xl overflow-hidden">
                   <img src={customer?.avatar_url || profile?.avatar_url || "https://avatar.vercel.sh/customer"} alt="Profile" className="w-full h-full object-cover" />
                </div>
                <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-[#00BC7D] rounded-2xl flex items-center justify-center border-4 border-white dark:border-zinc-900 shadow-lg">
                   <Shield className="w-5 h-5 text-white" />
                </div>
             </div>
             <div>
                <h3 className="text-xl font-black dark:text-white">{customer?.full_name || profile?.full_name || "Nego Customer"}</h3>
                <p className="text-sm font-bold text-zinc-400 mt-1">Member since {new Date(profile?.created_at).getFullYear()}</p>
             </div>
             <div className="flex items-center justify-center gap-2 py-2 px-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500">
                <CheckCircle className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-widest">Verified Account</span>
             </div>
          </div>

          <div className="bg-zinc-900 dark:bg-[#0A0A0A] border border-zinc-800 rounded-[32px] p-8 text-white space-y-6">
             <h4 className="text-sm font-black uppercase tracking-widest text-[#00BC7D]">Account Health</h4>
             <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                   <span className="font-bold text-zinc-400">Negotiation Score</span>
                   <span className="font-black text-[#00BC7D]">84/100</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                   <div className="w-[84%] h-full bg-[#00BC7D]" />
                </div>
                <p className="text-[10px] text-zinc-500 font-medium leading-relaxed">Your high score indicates successful deals and timely responses. You likely qualify for "Preferred Client" status.</p>
             </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-8">
           <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-[32px] p-10 space-y-10">
              <div className="space-y-6">
                 <h4 className="text-sm font-black uppercase tracking-widest text-[#00BC7D]">Personal Information</h4>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-1">
                       <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Full Name</p>
                       <p className="font-bold text-zinc-900 dark:text-white">{customer?.full_name || profile?.full_name || "N/A"}</p>
                    </div>
                    <div className="space-y-1">
                       <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Email Address</p>
                       <p className="font-bold text-zinc-900 dark:text-white">{profile?.email || "N/A"}</p>
                    </div>
                    <div className="space-y-1">
                       <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Phone Number</p>
                       <p className="font-bold text-zinc-900 dark:text-white">{customer?.phone_number || "Not provided"}</p>
                    </div>
                 </div>
              </div>

              <div className="space-y-6 pt-8 border-t border-zinc-50 dark:border-zinc-800/50">
                 <h4 className="text-sm font-black uppercase tracking-widest text-[#00BC7D]">Shipping Addresses</h4>
                 {customer?.address_line ? (
                   <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-700 relative group cursor-pointer hover:border-[#00BC7D] transition-colors">
                      <div className="flex items-start gap-4">
                         <div className="h-10 w-10 bg-white dark:bg-zinc-900 rounded-xl flex items-center justify-center border border-zinc-100 dark:border-zinc-700 shadow-sm">
                            <MapPin className="w-5 h-5 text-zinc-400 group-hover:text-[#00BC7D] transition-colors" />
                         </div>
                         <div>
                            <h5 className="font-bold text-zinc-900 dark:text-white sm:text-base">Primary Residence</h5>
                            <p className="text-sm text-zinc-500 mt-1 leading-relaxed">
                              {customer.address_line},<br />
                              {customer.city}, {customer.state} - {customer.pincode}
                            </p>
                         </div>
                      </div>
                   </div>
                 ) : (
                   <p className="text-sm text-zinc-500">No address saved yet.</p>
                 )}
                 <button className="text-sm font-bold text-[#00BC7D] flex items-center gap-2 hover:underline">
                    + Add New Address
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
