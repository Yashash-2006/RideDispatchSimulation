import React from 'react';
import { motion } from 'framer-motion';
import { Clock, TrendingUp, Users, CheckCircle2, AlertTriangle, Zap, Activity, List } from 'lucide-react';

export default function StatsPanel({ stats }) {
  const items = [
    { label: 'Avg Wait', value: stats.avg_wait, unit: 't', icon: Clock, color: 'text-blue-400' },
    { label: 'Avg TA', value: stats.avg_turnaround, unit: 't', icon: TrendingUp, color: 'text-emerald-400' },
    { label: 'Thruput', value: stats.throughput, unit: 'r/t', icon: Zap, color: 'text-amber-400' },
    { label: 'Util', value: stats.utilization, unit: '%', icon: Activity, color: 'text-purple-400' },
    { label: 'Starve', value: stats.starvation, unit: 'r', icon: AlertTriangle, color: stats.starvation > 0 ? 'text-red-400' : 'text-gray-400' },
    { label: 'Done', value: stats.completed, unit: 'r', icon: CheckCircle2, color: 'text-cyan-400' },
    { label: 'Queue', value: stats.in_queue, unit: 'r', icon: List, color: 'text-pink-400' },
    { label: 'Active', value: stats.running, unit: 'r', icon: Users, color: 'text-orange-400' },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {items.map((item, idx) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.03 }}
          className="bg-panel/40 p-2 rounded-xl border border-white/5 flex flex-col gap-0.5 shadow-sm min-w-0"
        >
          <div className="flex items-center justify-between opacity-60">
            <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest truncate">{item.label}</span>
            <item.icon className={`w-2.5 h-2.5 ${item.color}`} />
          </div>
          <div className="flex items-baseline gap-0.5 overflow-hidden">
            <span className={`text-sm font-black font-mono tracking-tighter truncate ${item.color}`}>
              {item.value}
            </span>
            <span className="text-[8px] font-medium text-gray-600 uppercase">{item.unit}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
