"use client";

import React from "react";
import { motion } from "framer-motion";
import { Clock, ShieldAlert, Mail, LogOut, RefreshCcw, CheckCircle } from "lucide-react";
import { signOutAction, checkApprovalStatusAction } from "../actions/auth";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function WaitingApprovalPage() {
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Auto-check status every 15 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      const { isApproved } = await checkApprovalStatusAction();
      if (isApproved) {
        toast.success("Identity verified! Redirecting to your dashboard...");
        window.location.href = "/";
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [router]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const { isApproved } = await checkApprovalStatusAction();
    if (isApproved) {
      toast.success("Application approved! Access granted.", {
        description: "Your session is being synchronized."
      });
      window.location.href = "/";
    } else {
      toast.info("Status: Still under review", {
        description: "Our team is currently verifying your business credentials."
      });
    }
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleLogout = async () => {
    const toastId = toast.loading("Logging you out safely...");
    try {
      await signOutAction();
      toast.success("Logged out successfully", { id: toastId });
    } catch (err) {
      // In case of any redirect errors, force go to login
      window.location.href = "/login";
    }
  };

  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-[#050505] flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-emerald-500/5 via-transparent to-transparent">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full backdrop-blur-3xl bg-white/70 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 p-10 rounded-[40px] shadow-2xl text-center"
      >
        <div className="w-20 h-20 bg-[#00BC7D]/10 rounded-[30px] flex items-center justify-center mx-auto mb-8 relative">
          <Clock className="w-10 h-10 text-[#00BC7D] animate-pulse" />
          <div className="absolute -top-1 -right-1 h-6 w-6 bg-amber-500 rounded-full flex items-center justify-center border-4 border-white dark:border-zinc-900">
            <ShieldAlert className="w-3 h-3 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-4">
          Verification Pending
        </h1>
        
        <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed mb-10">
          Your application is currently being verified by our compliance team. This typically takes <span className="text-[#00BC7D] font-bold italic underline decoration-wavy offset-4">24-48 business hours</span>.
        </p>

        <div className="space-y-4">
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center justify-center gap-3 w-full h-12 bg-[#00BC7D] text-white rounded-2xl font-bold text-sm shadow-xl shadow-[#00BC7D]/30 hover:bg-[#009b67] transition-all active:scale-[0.98] disabled:opacity-50"
          >
            <RefreshCcw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? "Synchronizing..." : "Check Approval Status"}
          </button>

          <Link 
            href="mailto:compliance@negoai.com"
            className="flex items-center justify-center gap-3 w-full h-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl font-semibold text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800/80 transition-all active:scale-[0.98]"
          >
            <Mail className="w-4 h-4 text-zinc-400" />
            Contact Compliance
          </Link>
          
          <button 
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 text-sm font-semibold text-zinc-500 hover:text-red-500 transition-colors w-full pt-4"
          >
            <LogOut className="w-3.5 h-3.5 opacity-60" />
            Sign out of account
          </button>
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-100 dark:border-zinc-800/50">
          <p className="text-[10px] uppercase tracking-widest font-bold text-zinc-400">
            Nego AI Enterprise Ecosystem
          </p>
        </div>
      </motion.div>
    </div>
  );
}
