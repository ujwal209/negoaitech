"use client";

import React, { useEffect, useRef } from 'react';
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';

const Counter = ({ value, suffix = "", decimals = 0 }: { value: number, suffix?: string, decimals?: number }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    damping: 30,
    stiffness: 100,
  });
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (isInView) {
      motionValue.set(value);
    }
  }, [isInView, value, motionValue]);

  useEffect(() => {
    springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = latest.toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });
      }
    });
  }, [springValue, decimals]);

  return <span ref={ref}>0</span>;
};

export default function MetricsSection() {
  return (
    <section id="metrics" className="relative py-24 md:py-32 overflow-hidden bg-white dark:bg-[#050505]">
      {/* Subtle brand-colored accent light */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-800 to-transparent" />
      
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          
          {/* Metric 1 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="flex flex-col items-center text-center group"
          >
            <div className="text-6xl md:text-8xl font-bold tracking-tighter text-zinc-900 dark:text-white mb-4 flex items-baseline">
              <Counter value={0} />
            </div>
            <div className="h-1 w-12 bg-[#00BC7D] mb-6 rounded-full transition-all group-hover:w-24 duration-500" />
            <h4 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Manual Intervention</h4>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed max-w-[240px]">
              Complete hands-free document processing from ingestion to audit.
            </p>
          </motion.div>

          {/* Metric 2 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col items-center text-center group"
          >
            <div className="text-6xl md:text-8xl font-bold tracking-tighter text-[#00BC7D] mb-4 flex items-baseline">
              <Counter value={99.8} decimals={1} />
              <span className="text-3xl md:text-4xl text-zinc-400 ml-1">%</span>
            </div>
            <div className="h-1 w-12 bg-[#00BC7D] mb-6 rounded-full transition-all group-hover:w-24 duration-500" />
            <h4 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Extraction Precision</h4>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed max-w-[240px]">
              Market-leading accuracy in identifying nested line items and complex tables.
            </p>
          </motion.div>

          {/* Metric 3 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col items-center text-center group"
          >
            <div className="text-6xl md:text-8xl font-bold tracking-tighter text-zinc-900 dark:text-white mb-4 flex items-baseline">
              <span className="text-3xl md:text-4xl text-zinc-400 mr-1">&lt;</span>
              <Counter value={1} />
              <span className="text-3xl md:text-4xl text-zinc-400 ml-1">s</span>
            </div>
            <div className="h-1 w-12 bg-[#00BC7D] mb-6 rounded-full transition-all group-hover:w-24 duration-500" />
            <h4 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Processing Latency</h4>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed max-w-[240px]">
              Instantaneous cross-referencing between logistics partners and vendors.
            </p>
          </motion.div>

        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-800 to-transparent" />
    </section>
  );
}