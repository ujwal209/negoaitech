"use client";

import React, { useState, useEffect } from "react";
import { CldUploadWidget } from "next-cloudinary";
import { motion } from "framer-motion";
import { 
  User, 
  Mail, 
  Camera, 
  ShieldCheck, 
  Save, 
  RefreshCcw,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { updateAdminProfile } from "@/app/actions/admin";
import { createBrowserSupabaseClient } from "@/lib/supabase";

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const supabase = createBrowserSupabaseClient();

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        setProfile(data);
        setAvatarUrl(data?.avatar_url || "");
      }
      setLoading(false);
    }
    loadProfile();
  }, []);

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const fullName = formData.get("fullName") as string;
    const email = formData.get("email") as string;

    const res = await updateAdminProfile({ 
      full_name: fullName, 
      email: email, 
      avatar_url: avatarUrl 
    });

    if (res.success) {
      toast.success("Profile updated successfully!");
    } else {
      toast.error(res.error || "Update failed");
    }
    setSaving(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[500px]">
      <Loader2 className="animate-spin text-[#00BC7D]" size={40} />
    </div>
  );

  return (
    <div className="p-6 lg:p-10 max-w-4xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Admin Profile</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Manage your administrator credentials and presence.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-500 text-xs font-bold uppercase tracking-widest">
          <ShieldCheck size={14} />
          Super Admin Verified
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Avatar Upload Area */}
        <div className="lg:col-span-1 space-y-6">
           <div className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-8 rounded-[40px] text-center shadow-sm">
             <div className="relative group mx-auto w-40 h-40 mb-6">
                <div className="h-full w-full rounded-[48px] bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border-4 border-white dark:border-zinc-900 shadow-xl transition-all group-hover:scale-[1.02]">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User size={64} className="text-zinc-400" />
                  )}
                </div>
                
                <CldUploadWidget 
                  uploadPreset="negoai_avatars"
                  onSuccess={(result: any) => {
                    if (result?.info?.secure_url) {
                      setAvatarUrl(result.info.secure_url);
                      toast.success("Image uploaded!");
                    }
                  }}
                >
                  {({ open }) => (
                    <button 
                      onClick={() => open()}
                      className="absolute bottom-2 right-2 h-12 w-12 bg-[#00BC7D] text-white rounded-2xl flex items-center justify-center shadow-lg border-4 border-white dark:border-zinc-900 group-hover:scale-110 transition-all active:scale-95"
                    >
                      <Camera size={20} />
                    </button>
                  )}
                </CldUploadWidget>
             </div>

             <h3 className="font-bold text-lg">{profile?.full_name || "Admin User"}</h3>
             <p className="text-zinc-500 text-xs font-medium uppercase tracking-widest mt-1">Nego AI Ecosystem</p>
           </div>
        </div>

        {/* Right: Profile Form */}
        <div className="lg:col-span-2 space-y-8">
           <form onSubmit={handleUpdate} className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-8 lg:p-10 rounded-[40px] shadow-sm space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 px-1">
                    <User size={16} className="text-[#00BC7D]" />
                    Full Name
                  </label>
                  <input 
                    name="fullName"
                    defaultValue={profile?.full_name}
                    className="w-full h-14 bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 rounded-2xl px-5 text-sm outline-none focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/5 transition-all text-zinc-900 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 px-1">
                    <Mail size={16} className="text-[#00BC7D]" />
                    Email Address
                  </label>
                  <input 
                    name="email"
                    defaultValue={profile?.email}
                    className="w-full h-14 bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 rounded-2xl px-5 text-sm outline-none focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/5 transition-all text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800/50 flex items-center gap-4">
                 <button 
                   type="submit" 
                   disabled={saving}
                   className="flex-1 h-14 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-2xl font-bold transition-all shadow-xl shadow-[#00BC7D]/20 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
                 >
                   {saving ? <RefreshCcw className="animate-spin" size={18} /> : <Save size={18} />}
                   Save Changes
                 </button>
                 <button type="button" className="h-14 px-8 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-zinc-500 font-bold hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all">
                   Cancel
                 </button>
              </div>
           </form>
        </div>
      </div>
    </div>
  );
}
