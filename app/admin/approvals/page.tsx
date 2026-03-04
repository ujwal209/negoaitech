"use client";

import React, { useEffect, useState } from "react";
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Store, 
  Truck, 
  AlertCircle,
  FileText,
  Clock,
  ExternalLink,
  ShieldAlert,
  Fingerprint,
  MapPin,
  ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { approveProfile, rejectProfile, getPendingProfiles } from "@/app/actions/admin";
import { toast } from "sonner";

export default function PendingApprovalsPage() {
  const [pending, setPending] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPending = async () => {
    setLoading(true);
    const data = await getPendingProfiles();
    setPending(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadPending();
  }, []);

  const handleApprove = async (id: string) => {
    const res = await approveProfile(id);
    if (res.success) {
      toast.success("Identity Verified. Terminal Active.");
      loadPending();
    } else {
      toast.error(res.error || "Verification failed");
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm("Are you sure you want to terminate this applicant's access?")) return;
    const res = await rejectProfile(id);
    if (res.success) {
      toast.error("Application Dismissed");
      loadPending();
    } else {
      toast.error(res.error || "Rejection failed");
    }
  };

  return (
    <div className="p-6 lg:p-10 space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="h-14 w-14 bg-[#00BC7D]/10 rounded-3xl flex items-center justify-center text-[#00BC7D]">
               <ShieldAlert className="w-7 h-7" />
             </div>
             <div>
               <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white">Security Clearing</h1>
               <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">Verify pending nodes to grant ecosystem access.</p>
             </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="relative h-14 px-8 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-3xl flex items-center gap-3 font-black text-xs uppercase tracking-widest overflow-hidden group">
              <div className="absolute inset-0 bg-white/10 dark:bg-black/10 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
              <span className="h-2 w-2 bg-[#00BC7D] rounded-full animate-ping" />
              Live Queue: {pending.length}
           </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-80 rounded-[50px] bg-zinc-100 dark:bg-zinc-900 animate-pulse border border-zinc-200/50 dark:border-zinc-800/50" />
          ))}
        </div>
      ) : pending.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-40 text-center space-y-6"
        >
          <div className="h-24 w-24 bg-[#00BC7D]/5 rounded-[40px] flex items-center justify-center border-2 border-dashed border-[#00BC7D]/20">
            <CheckCircle className="w-10 h-10 text-[#00BC7D]/40" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-tight">Queue Depleted</h3>
            <p className="text-zinc-500 max-w-xs mx-auto mt-2 font-medium">No partners currently awaiting authentication.</p>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
          <AnimatePresence mode="popLayout">
            {pending.map((user, i) => (
              <motion.div
                key={user.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative backdrop-blur-3xl bg-white/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-10 rounded-[60px] shadow-sm hover:border-[#00BC7D]/40 transition-all flex flex-col min-h-[500px]"
              >
                {/* Visual Header */}
                <div className="flex items-start justify-between mb-10">
                   <div className="relative">
                      <div className="h-24 w-24 rounded-[40px] bg-zinc-100 dark:bg-zinc-800 border-2 border-zinc-200 dark:border-zinc-800 overflow-hidden ring-4 ring-offset-4 ring-[#00BC7D]/0 group-hover:ring-[#00BC7D]/20 group-hover:ring-offset-white dark:group-hover:ring-offset-[#050505] transition-all">
                        {user.avatar_url ? (
                          <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-300 dark:text-zinc-700">
                             <Users size={32} />
                          </div>
                        )}
                      </div>
                      <div className={`absolute -bottom-2 -right-2 h-10 w-10 flex items-center justify-center rounded-2xl border-4 border-white dark:border-[#050505] shadow-lg ${
                        user.role === 'vendor' ? 'bg-[#00BC7D] text-white' : 'bg-blue-600 text-white'
                      }`}>
                        {user.role === 'vendor' ? <Store size={18} /> : <Truck size={18} />}
                      </div>
                   </div>
                   <div className="text-right">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        user.role === 'vendor' ? 'bg-[#00BC7D]/10 text-[#00BC7D]' : 'bg-blue-600/10 text-blue-600'
                      }`}>
                        {user.role}
                      </span>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-3 flex items-center justify-end gap-1">
                        <Clock size={10} /> {new Date(user.created_at).toLocaleDateString()}
                      </p>
                   </div>
                </div>

                {/* Identity Info */}
                <div className="space-y-1 mb-8">
                  <h3 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight leading-none truncate">{user.business?.business_name || user.full_name}</h3>
                  <p className="text-zinc-500 text-sm font-bold uppercase tracking-tight flex items-center gap-1">
                    <Fingerprint size={14} className="text-[#00BC7D]" /> {user.business?.gstin || "NO GSTIN PROVIDED"}
                  </p>
                </div>

                {/* Logistics Profile */}
                <div className="flex-1 space-y-6">
                   <div className="p-6 bg-zinc-50 dark:bg-zinc-950/50 rounded-[32px] border border-zinc-100 dark:border-zinc-900/50 space-y-4">
                      <div className="space-y-1">
                         <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Primary Contact</span>
                         <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">{user.full_name}</p>
                         <p className="text-xs font-medium text-zinc-500 truncate">{user.email}</p>
                      </div>
                      
                      {user.business && (
                        <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                           <span className="text-[10px] font-black uppercase tracking-widest text-[#00BC7D]">Geographical Node</span>
                           <div className="flex items-center gap-3">
                              <div className="flex-1 text-[10px] font-mono text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded-md">
                                {user.business.latitude.toFixed(4)}, {user.business.longitude.toFixed(4)}
                              </div>
                              <a 
                                href={`https://www.google.com/maps?q=${user.business.latitude},${user.business.longitude}`}
                                target="_blank"
                                className="h-8 w-8 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center hover:scale-110 active:scale-90 transition-all shadow-md shadow-black/10 dark:shadow-white/10"
                              >
                                <MapPin size={14} />
                              </a>
                           </div>
                        </div>
                      )}
                   </div>

                   <div className="space-y-2">
                     <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-2">Verification Document</span>
                     {user.business?.avatar_url ? (
                       <a 
                         href={user.business.avatar_url}
                         target="_blank"
                         className="w-full h-12 bg-white dark:bg-zinc-900 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-zinc-200 dark:border-zinc-800 flex items-center justify-center gap-3 hover:bg-[#00BC7D]/5 hover:border-[#00BC7D]/30 hover:text-[#00BC7D] transition-all group/btn"
                       >
                         <FileText size={16} />
                         View Identity Certificate
                         <ExternalLink size={12} className="opacity-0 group-hover/btn:opacity-100 translate-x-[-10px] group-hover:translate-x-0 transition-all" />
                       </a>
                     ) : (
                       <button 
                         disabled
                         className="w-full h-12 bg-zinc-50 dark:bg-zinc-950 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-zinc-100 dark:border-zinc-900 flex items-center justify-center gap-3 text-zinc-400 opacity-50 cursor-not-allowed"
                       >
                         <ShieldAlert size={16} />
                         No Certificate Uploaded
                       </button>
                     )}
                   </div>
                </div>

                {/* Final Actions */}
                <div className="pt-8 grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => handleReject(user.id)}
                    className="h-14 bg-zinc-100 dark:bg-zinc-900 hover:bg-red-500/10 hover:text-red-600 text-zinc-400 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 border border-transparent hover:border-red-500/20"
                  >
                    <XCircle size={18} />
                    Reject
                  </button>
                  <button 
                    onClick={() => handleApprove(user.id)}
                    className="h-14 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-[#00BC7D]/20 active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    <ShieldCheck size={18} />
                    Authorize
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
