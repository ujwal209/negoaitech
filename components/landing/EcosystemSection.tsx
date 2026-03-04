"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Network, ShieldCheck, Users, CheckCircle2 } from 'lucide-react';

const ecosystemData = [
  {
    id: "dealers",
    icon: <Network className="w-6 h-6 text-[#00BC7D]" />,
    title: "Dealer Ecosystem",
    color: "#00BC7D",
    features: [
      "Zero-touch purchase orders based on real-time stock velocity.",
      "Intelligent routing for intra-ecosystem stock transfers.",
      "Automated 3-way matching (Order vs. Receipt vs. Invoice)."
    ]
  },
  {
    id: "vendors",
    icon: <ShieldCheck className="w-6 h-6 text-[#00BC7D]" />,
    title: "Vendor Network",
    color: "#00BC7D",
    features: [
      "Dynamic pricing execution for inventory optimization.",
      "Centralized dispute resolution with verifiable image proofs.",
      "Predictive credit scoring for accelerated accounts receivable."
    ]
  },
  {
    id: "customers",
    icon: <Users className="w-6 h-6 text-[#00BC7D]" />,
    title: "Customer Experience",
    color: "#00BC7D",
    features: [
      "Frictionless portal for tracking and delivery validation.",
      "Automated returns processing with instant AI verification.",
      "Personalized stock alerts based on purchasing behavior."
    ]
  }
];

export default function EcosystemSection() {
  return (
    <section id="ecosystem" className="py-24 md:py-32 px-6 bg-white dark:bg-[#050505] transition-colors">
      <div className="max-w-[1200px] mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-xl">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white mb-6">
              A Unified Ecosystem.
            </h2>
            <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
              We bridge the communication gap between all stakeholders, ensuring data flows seamlessly from production to the end consumer.
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-zinc-200 dark:border-zinc-800 text-sm font-medium text-zinc-500">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00BC7D] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00BC7D]"></span>
            </span>
            Live Network Sync
          </div>
        </div>

        {/* Ecosystem Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {ecosystemData.map((tier, index) => (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
              className="relative group p-8 rounded-[2rem] bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 hover:border-[#00BC7D]/30 transition-all duration-500 overflow-hidden"
            >
              {/* Subtle hover background decoration */}
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#00BC7D]/5 dark:bg-[#00BC7D]/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />

              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center mb-8 shadow-sm group-hover:shadow-md transition-shadow">
                {tier.icon}
              </div>

              <h3 className="text-xl font-bold mb-6 text-zinc-900 dark:text-white tracking-tight">
                {tier.title}
              </h3>

              <ul className="space-y-5">
                {tier.features.map((feature, fIndex) => (
                  <li key={fIndex} className="flex items-start gap-3 group/item">
                    <CheckCircle2 className="w-5 h-5 mt-0.5 text-[#00BC7D] shrink-0" />
                    <span className="text-sm md:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed transition-colors group-hover/item:text-zinc-900 dark:group-hover/item:text-zinc-200">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Interactive Connection Line (Visual only) */}
        <div className="hidden md:block mt-16 p-8 rounded-[2.5rem] bg-gradient-to-r from-[#00BC7D]/10 via-[#00BC7D]/5 to-transparent border border-[#00BC7D]/20">
            <div className="flex items-center justify-between text-sm font-semibold text-[#00BC7D] tracking-widest uppercase">
                <span>Production</span>
                <div className="h-px flex-1 mx-8 bg-gradient-to-r from-[#00BC7D] to-transparent opacity-30" />
                <span>Logistics</span>
                <div className="h-px flex-1 mx-8 bg-gradient-to-r from-transparent to-[#00BC7D] opacity-30" />
                <span>Consumption</span>
            </div>
        </div>

      </div>
    </section>
  );
}