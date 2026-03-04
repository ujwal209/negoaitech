"use client";

import React from "react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";

export default function GrowthChart({ data }: { data: { name: string; users: number }[] }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="h-[300px] w-full mt-6">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00BC7D" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00BC7D" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888820" />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: '#888888' }}
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: '#888888' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#0A0A0A', 
              border: '1px solid #27272a',
              borderRadius: '12px',
              fontSize: '12px'
            }}
            itemStyle={{ color: '#00BC7D' }}
          />
          <Area 
            type="monotone" 
            dataKey="users" 
            stroke="#00BC7D" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorUsers)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
