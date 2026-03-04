"use client";
import { motion } from 'framer-motion';
import { Layers, Globe, ShieldCheck, ArrowUpRight } from 'lucide-react';

export function VisualPanel() {
  return (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#00BC7D] rounded-xl flex items-center justify-center shadow-lg shadow-[#00BC7D]/20">
            <Layers className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tighter text-zinc-900 dark:text-white">Nego AI</span>
        </div>

        <div className="space-y-6">
          <h1 className="text-5xl xl:text-7xl font-bold tracking-tight text-zinc-900 dark:text-white leading-[1.1]">
            Standardizing <br />
            <span className="text-[#00BC7D]">Global Trade.</span>
          </h1>
          <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-md leading-relaxed">
            Nego AI automates the complexity of B2B negotiations, ensuring 
            transparency and speed across your entire supply chain.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 max-w-sm">
          <MetricCard title="Processing Time" value="-84%" />
          <MetricCard title="Negotiation Accuracy" value="99.9%" />
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-zinc-400">
        <span className="flex items-center gap-2 font-black uppercase tracking-widest text-zinc-500">
           <ShieldCheck size={14} className="text-[#00BC7D]" /> SOC2 TYPE II COMPLIANT
        </span>
      </div>
    </div>
  );
}

function MetricCard({ title, value }: { title: string, value: string }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800">
      <span className="text-sm font-medium text-zinc-500">{title}</span>
      <span className="text-lg font-bold text-[#00BC7D] flex items-center gap-1">
        {value} <ArrowUpRight size={14} />
      </span>
    </div>
  );
}