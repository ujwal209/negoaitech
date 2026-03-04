"use client";

import React, { useEffect, useState } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from "recharts";
import { 
  TrendingUp, 
  Activity, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Clock,
  ArrowUpRight
} from "lucide-react";
import { motion } from "framer-motion";
import { getDetailedAnalytics } from "@/app/actions/admin";

const COLORS = ["#00BC7D", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6"];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      const result = await getDetailedAnalytics();
      setData(result);
      setLoading(false);
    }
    fetchAnalytics();
  }, []);

  if (loading) return (
    <div className="p-10 space-y-10 animate-pulse">
      <div className="h-10 w-64 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="h-80 bg-zinc-100 dark:bg-zinc-900 rounded-[40px]" />
        <div className="h-80 bg-zinc-100 dark:bg-zinc-900 rounded-[40px]" />
      </div>
    </div>
  );

  // Process data for charts
  const statusData = Object.entries(data.statusDistribution).map(([name, value]) => ({ name, value }));
  
  const dailyTx = data.transactions.reduce((acc: any, curr: any) => {
    const day = new Date(curr.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    acc[day] = (acc[day] || 0) + Number(curr.amount);
    return acc;
  }, {});
  const txLineData = Object.entries(dailyTx).map(([name, amount]) => ({ name, amount }));

  return (
    <div className="p-6 lg:p-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Analytics Command</h1>
          <p className="text-zinc-500 text-sm mt-1">Deep insights into transaction volume and ecosystem flow.</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-2 flex items-center gap-2 shadow-sm">
           <Activity className="text-[#00BC7D] animate-pulse" size={18} />
           <span className="text-[10px] uppercase font-black tracking-widest text-[#00BC7D]">Live Telemetry</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Transaction Volume Line Chart */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 p-8 rounded-[40px] shadow-sm"
        >
          <div className="flex items-center gap-3 mb-8">
             <div className="p-2 bg-[#00BC7D]/10 rounded-xl">
               <TrendingUp className="text-[#00BC7D] w-5 h-5" />
             </div>
             <h3 className="font-bold text-lg">Transaction Volume (30D)</h3>
          </div>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={txLineData}>
                 <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#888' }} />
                 <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#888' }} />
                 <Tooltip 
                    contentStyle={{ backgroundColor: '#0A0A0A', borderRadius: '12px', border: '1px solid #222' }}
                    itemStyle={{ color: '#00BC7D', fontSize: '12px' }}
                 />
                 <Line type="monotone" dataKey="amount" stroke="#00BC7D" strokeWidth={3} dot={{ r: 4, fill: '#00BC7D' }} activeDot={{ r: 6 }} />
               </LineChart>
             </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Order Status Pie Chart */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 p-8 rounded-[40px] shadow-sm"
        >
          <div className="flex items-center gap-3 mb-8">
             <div className="p-2 bg-blue-500/10 rounded-xl">
               <CreditCard className="text-blue-500 w-5 h-5" />
             </div>
             <h3 className="font-bold text-lg">Order Distributions</h3>
          </div>
          <div className="h-[300px] flex flex-col md:flex-row items-center gap-6">
             <div className="flex-1 h-full">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
               </ResponsiveContainer>
             </div>
             <div className="w-full md:w-48 space-y-4">
                {statusData.map((s, i) => (
                   <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{s.name}</span>
                      </div>
                      <span className="text-sm font-black">{s.value}</span>
                   </div>
                ))}
             </div>
          </div>
        </motion.div>
      </div>

      {/* Bill Extractions Log */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[40px] overflow-hidden"
      >
        <div className="p-8 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
           <div className="flex items-center gap-3">
             <div className="p-2 bg-amber-500/10 rounded-xl">
               <FileText className="text-amber-500 w-5 h-5" />
             </div>
             <h3 className="font-bold text-lg">OCR Bill Extraction Logs</h3>
           </div>
           <button className="text-sm font-semibold text-[#00BC7D] flex items-center gap-1 hover:underline">
             View All Logs <ArrowUpRight size={14} />
           </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-900/50">
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Bill ID</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Total Amount</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Confidence</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Status</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Processed At</th>
              </tr>
            </thead>
            <tbody>
              {data.recentBills.length === 0 ? (
                <tr>
                   <td colSpan={5} className="p-10 text-center text-zinc-500 text-sm italic">
                      No billing extractions found in recent period.
                   </td>
                </tr>
              ) : data.recentBills.map((bill: any) => (
                <tr key={bill.id} className="border-b border-zinc-50 dark:border-zinc-800/50 hover:bg-[#00BC7D]/5 transition-colors">
                  <td className="p-6 font-mono text-xs text-zinc-500">{bill.id.slice(0, 8)}...</td>
                  <td className="p-6 font-bold text-zinc-900 dark:text-white">${bill.total_amount || 0}</td>
                  <td className="p-6">
                    <div className="flex items-center gap-2">
                       <span className="text-xs font-semibold text-emerald-500">{bill.confidence_score * 100}%</span>
                       <div className="h-1.5 w-16 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${bill.confidence_score * 100}%` }} />
                       </div>
                    </div>
                  </td>
                  <td className="p-6">
                     <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                       bill.status === 'processed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                     }`}>
                       {bill.status}
                     </span>
                  </td>
                  <td className="p-6 text-zinc-400 text-xs flex items-center gap-2">
                    <Clock size={12} />
                    {new Date(bill.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
