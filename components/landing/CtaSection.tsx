"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import Link from 'next/link';

export default function CtaSection() {
  return (
    <section id="enterprise" className="relative py-24 md:py-40 overflow-hidden bg-white dark:bg-[#050505]">
      
      {/* Premium Background Visuals */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* Large Radial Glow using Brand Color */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[800px] h-[500px] bg-[#00BC7D]/10 dark:bg-[#00BC7D]/20 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
        >
          {/* Section Sub-header */}
          <div className="flex items-center justify-center gap-2 text-[#00BC7D] font-bold text-xs uppercase tracking-[0.2em] mb-6">
            <Zap size={14} className="fill-[#00BC7D]" />
            Ready for the future of logistics?
          </div>

          {/* Main Headline */}
          <h2 className="text-4xl md:text-7xl font-bold tracking-tight text-zinc-900 dark:text-white mb-8">
            Scale your operations <br /> 
            <span className="text-zinc-400 dark:text-zinc-500">without the manual overhead.</span>
          </h2>

          {/* Meaningful Context */}
          <p className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed">
            Join forward-thinking supply chain leaders who use Nego AI to turn physical paperwork into actionable digital intelligence in seconds.
          </p>

          {/* Action Area */}
          <div className="flex flex-col items-center gap-8">
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              <Link href="/signup" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto h-16 px-10 rounded-full bg-[#00BC7D] hover:bg-[#00a36c] text-white text-lg font-bold transition-all shadow-2xl shadow-[#00BC7D]/30 group">
                  Get Started for Free <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto h-16 px-10 rounded-full border-zinc-200 dark:border-zinc-800 text-lg font-bold hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all text-zinc-900 dark:text-white">
                  Sign In to Dashboard
                </Button>
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 pt-4 text-sm font-medium text-zinc-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#00BC7D]" /> No credit card required
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#00BC7D]" /> Setup in 15 minutes
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#00BC7D]" /> SOC2 Type II Certified
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Modern Grid Overlay - extremely subtle */}
      <div className="absolute inset-0 z-[-1] opacity-[0.03] dark:opacity-[0.05] pointer-events-none" 
           style={{ backgroundImage: `radial-gradient(#00BC7D 0.5px, transparent 0.5px)`, backgroundSize: '32px 32px' }} 
      />
    </section>
  );
}