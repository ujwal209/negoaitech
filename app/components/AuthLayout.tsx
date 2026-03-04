"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Layers, CheckCircle2 } from "lucide-react";
import FluidBackground from "./FluidBackground";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="flex min-h-[100dvh] w-full bg-zinc-50 dark:bg-[#050505] selection:bg-[#00BC7D]/30">
      {/* Left Pane - Visuals & Marketing Info */}
      <div className="relative hidden w-1/2 lg:flex flex-col bg-zinc-100 dark:bg-[#0A0A0A] border-r border-zinc-200/50 dark:border-white/5 overflow-hidden">
        
        {/* ThreeJS Background Canvas */}
        {mounted && (
          <div className="absolute inset-0 pointer-events-none z-0">
            <FluidBackground />
          </div>
        )}
        
        {/* Gradient Overlay for text readability over 3D canvas */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-100/90 via-zinc-100/10 to-transparent dark:from-[#0A0A0A] dark:via-[#0A0A0A]/30 dark:to-transparent z-0 pointer-events-none" />

        <div className="relative z-10 flex flex-col justify-between h-full p-12 lg:p-16 2xl:p-24">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-[#00BC7D] rounded-xl flex items-center justify-center shadow-lg shadow-[#00BC7D]/20">
              <Layers className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Nego AI</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-xl mt-auto pb-8"
          >
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-6 leading-tight">
              {title}
            </h1>
            <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-10 leading-relaxed max-w-md">
              {subtitle}
            </p>

            <div className="flex flex-col gap-4">
              {[
                "Advanced AI-driven negotiation insights",
                "Real-time strategic recommendations",
                "Enterprise-grade security & privacy"
              ].map((feature, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#00BC7D] flex-shrink-0" />
                  <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{feature}</span>
                </div>
              ))}
            </div>
          </motion.div>
          
        </div>
      </div>

      {/* Right Pane - Scrolling Form area */}
      <div className="flex flex-col flex-1 w-full lg:w-1/2 relative overflow-y-auto">
        <div className="absolute top-6 left-6 lg:hidden flex items-center gap-2 z-20">
          <div className="h-8 w-8 bg-[#00BC7D] rounded-lg flex items-center justify-center">
            <Layers className="text-white w-4 h-4" />
          </div>
          <span className="font-bold text-zinc-900 dark:text-white">Nego AI</span>
        </div>

        <div className="flex items-center justify-center min-h-full p-6 sm:p-12 py-20">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[420px]"
          >
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
