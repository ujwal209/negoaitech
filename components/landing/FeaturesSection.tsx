"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { IconExtract, IconVector, IconArbitrage } from '@/components/icons/CustomIcons';

const features = [
  {
    icon: <IconExtract />,
    title: "Intelligent Document Parsing",
    description: "Ingest raw physical invoices and receipts. Our layout-aware engine understands complex spatial structures, linking disjointed tables into clean, structured databases automatically."
  },
  {
    icon: <IconVector />,
    title: "Contextual AI Memory",
    description: "Supply chain anomalies are instantly embedded into vector storage. Bypass basic SQL logic to get human-readable, contextual reasons for vendor delays and stock issues."
  },
  {
    icon: <IconArbitrage />,
    title: "Automated Reconciliation",
    description: "Discrepancies between Purchase Orders and Goods Receipts trigger an autonomous verification loop. Disputes are validated against raw image proofs instantly, saving hours of manual review."
  }
];

export default function FeaturesSection() {
  // Staggered animation for when the section scrolls into view
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 40 },
    show: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const } 
    }
  };

  return (
    <section id="platform" className="py-24 md:py-32 px-6 bg-zinc-50 dark:bg-[#050505] relative overflow-hidden">
      
      {/* Subtle Background Glow to tie the section together */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-64 bg-[#00BC7D]/5 dark:bg-[#00BC7D]/10 blur-[120px] pointer-events-none" />

      <div className="max-w-[1200px] mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 md:mb-24">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white mb-6">
            Core Capabilities
          </h2>
          <p className="text-base md:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Everything you need to automate your supply chain workflow, built directly into a unified, intelligent platform.
          </p>
        </div>

        {/* Floating Cards Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10"
        >
          {features.map((feature, index) => (
            <motion.div 
              key={index}
              variants={cardVariants}
              whileHover={{ y: -8 }}
              className="group relative flex flex-col p-8 md:p-10 rounded-3xl bg-white dark:bg-[#0A0A0A] border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm hover:shadow-2xl hover:shadow-[#00BC7D]/10 dark:hover:shadow-[#00BC7D]/5 transition-all duration-300"
            >
              {/* Icon Container with soft brand color background */}
              <div className="w-14 h-14 rounded-2xl bg-[#00BC7D]/10 flex items-center justify-center mb-8 text-[#00BC7D] group-hover:scale-110 transition-transform duration-300 ease-out">
                {feature.icon}
              </div>
              
              <h3 className="text-xl md:text-2xl font-semibold mb-4 text-zinc-900 dark:text-white tracking-tight">
                {feature.title}
              </h3>
              
              <p className="text-zinc-600 dark:text-zinc-400 text-sm md:text-base leading-relaxed flex-grow">
                {feature.description}
              </p>

              {/* Interactive "Learn More" link */}
              <div className="mt-8 flex items-center text-[#00BC7D] text-sm font-semibold cursor-pointer">
                Explore Feature 
                <ChevronRight size={16} className="ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}