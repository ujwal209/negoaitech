"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MoveLeft, HelpCircle, Layers, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-[#050505] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />

      <div className="max-w-xl w-full text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="h-20 w-20 bg-[#00BC7D]/10 rounded-[28px] flex items-center justify-center mx-auto mb-8 animate-bounce">
            <Layers className="text-[#00BC7D] w-10 h-10" />
          </div>
          
          <h1 className="text-[120px] font-black leading-none tracking-tighter text-zinc-900 dark:text-white mb-4">
            404
          </h1>
          
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-4">
            Node Not Found
          </h2>
          
          <p className="text-zinc-500 dark:text-zinc-400 text-lg leading-relaxed max-w-md mx-auto">
            The destination you're trying to reach in the Nego AI ecosystem doesn't exist or has been relocated within the network.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
          <Link
            href="/"
            className="group h-14 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-2xl font-bold transition-all shadow-xl shadow-[#00BC7D]/20 flex items-center justify-center gap-3 active:scale-[0.98]"
          >
            <MoveLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            Back to Base
          </Link>
          
          <Link
            href="mailto:support@negoai.com"
            className="h-14 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all flex items-center justify-center gap-2"
          >
            <HelpCircle size={20} className="text-zinc-400" />
            Report Issue
          </Link>
        </div>

        <div className="mt-16 pt-8 border-t border-zinc-200/50 dark:border-zinc-800/50 flex flex-col items-center gap-4">
           <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
             <Compass size={14} className="text-[#00BC7D]" />
             System Status: Operational
           </div>
           <div className="flex items-center gap-6">
              <Link href="#" className="text-xs font-semibold text-zinc-400 hover:text-[#00BC7D] transition-colors">Documentation</Link>
              <Link href="#" className="text-xs font-semibold text-zinc-400 hover:text-[#00BC7D] transition-colors">API Reference</Link>
              <Link href="#" className="text-xs font-semibold text-zinc-400 hover:text-[#00BC7D] transition-colors">Ecosystem Stats</Link>
           </div>
        </div>
      </div>
    </div>
  );
}
