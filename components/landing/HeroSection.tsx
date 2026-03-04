"use client";
import { motion } from 'framer-motion';
import { ArrowRight, Zap } from 'lucide-react';
import { Button } from "@/components/ui/button";
import Link from 'next/link';

const IntegrationsCarousel = () => {
  const integrations = [
    "SAP ERP", 
    "ORACLE NETSUITE", 
    "MICROSOFT DYNAMICS", 
    "SUPABASE", 
    "SNOWFLAKE", 
    "SALESFORCE", 
    "WORKDAY", 
    "POSTGRESQL"
  ];
  
  // Double the array to create a seamless infinite loop
  const duplicatedIntegrations = [...integrations, ...integrations];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
      className="w-full overflow-hidden mt-24 pt-10 border-t border-zinc-100 dark:border-zinc-800/50 relative"
    >
      {/* Gradient Masks for smooth text fade on the edges */}
      <div className="absolute left-0 top-0 w-24 md:w-40 h-full bg-gradient-to-r from-white dark:from-[#050505] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 w-24 md:w-40 h-full bg-gradient-to-l from-white dark:from-[#050505] to-transparent z-10 pointer-events-none" />
      
      <p className="text-sm font-medium text-zinc-400 dark:text-zinc-500 text-center mb-8">
        Engineered to integrate seamlessly with your ecosystem
      </p>
      
      <motion.div 
        className="flex gap-16 md:gap-24 items-center w-max" 
        animate={{ x: ["0%", "-50%"] }} 
        transition={{ repeat: Infinity, ease: "linear", duration: 40 }}
      >
        {duplicatedIntegrations.map((item, i) => (
          <div 
            key={i} 
            className="text-xl md:text-2xl font-bold text-zinc-300 dark:text-zinc-800 tracking-tight"
          >
            {item}
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default function HeroSection() {
  // Premium cubic-bezier animation curve for smooth SaaS-style reveals
  const fadeUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }
  };

  return (
    <section className="relative pt-32 pb-20 px-6 max-w-6xl mx-auto flex flex-col justify-center items-center text-center overflow-hidden">
      
      {/* Brand Badge */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00BC7D]/10 border border-[#00BC7D]/20 text-[#00BC7D] text-xs font-bold tracking-wide uppercase mb-8"
      >
        <Zap size={14} className="text-[#00BC7D]" /> 
        Intelligent Supply Chain OS
      </motion.div>
      
      {/* Headline */}
      <motion.h1 
        {...fadeUp}
        className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-8 text-zinc-900 dark:text-white leading-[1.05]"
      >
        Supply Chain <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-b from-zinc-500 to-zinc-800 dark:from-white dark:to-zinc-500">
          Automated at the <br className="hidden md:block" /> Document Level.
        </span>
      </motion.h1>
      
      {/* Sub-headline */}
      <motion.p 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
        className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mb-12 leading-relaxed"
      >
        Nego AI bridges the gap between physical receipts and digital inventory. 
        Layout-aware models extract SKUs, validate math, and execute vendor logic—bypassing manual entry entirely.
      </motion.p>
      
      {/* CTA Buttons */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
        className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
      >
        <Link href="/login" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto rounded-full h-14 px-8 bg-[#00BC7D] hover:bg-[#00a36c] text-white text-base font-semibold transition-all shadow-lg shadow-[#00BC7D]/20 group">
            Login to Nego AI <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
        <Link href="/signup" className="w-full sm:w-auto">
          <Button variant="outline" className="w-full sm:w-auto rounded-full h-14 px-8 text-base font-medium border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
            Sign Up
          </Button>
        </Link>
      </motion.div>
      
      {/* Carousel */}
      <IntegrationsCarousel />
      
    </section>
  );
}