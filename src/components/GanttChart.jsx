import React from 'react';
import { motion } from 'framer-motion';

export default function GanttChart({ system }) {
  const { riders, tick_count } = system;
  const maxTick = Math.max(tick_count, 20);
  
  // Show last 10 riders
  const displayRiders = riders.slice(-10);

  if (displayRiders.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-600 italic text-sm">
        Start the simulation to see scheduling visualization...
      </div>
    );
  }

  return (
    <div className="min-w-[600px] space-y-3">
      {/* Time Axis */}
      <div className="flex border-b border-white/5 pb-2 mb-4">
        <div className="w-16 flex-shrink-0" />
        <div className="flex-1 relative h-6">
          {[0, 0.25, 0.5, 0.75, 1].map((p) => (
            <div 
              key={p} 
              className="absolute text-[10px] font-mono text-gray-500 transform -translate-x-1/2" 
              style={{ left: `${p * 100}%` }}
            >
              {Math.floor(p * maxTick)}
            </div>
          ))}
          <div className="absolute top-5 left-0 right-0 h-px bg-white/5" />
        </div>
      </div>

      {displayRiders.map((rider) => {
        const arrival = (rider.arrival_tick / maxTick) * 100;
        const start = rider.start_tick !== null ? (rider.start_tick / maxTick) * 100 : (tick_count / maxTick) * 100;
        const end = rider.end_tick !== null ? (rider.end_tick / maxTick) * 100 : (tick_count / maxTick) * 100;

        return (
          <div key={`gantt-row-${rider.rid}`} className="flex items-center group">
            <div className="w-16 flex-shrink-0 text-[10px] font-mono font-bold text-gray-400">
              RIDER {rider.rid}
            </div>
            <div className="flex-1 relative h-4 bg-black/20 rounded-full overflow-hidden">
              {/* Waiting Bar (Red) */}
              <motion.div
                className="absolute h-full bg-red-500/40 border-r border-red-500/20"
                style={{ left: `${arrival}%`, width: `${Math.max(0, start - arrival)}%` }}
                initial={false}
                animate={{ left: `${arrival}%`, width: `${Math.max(0, start - arrival)}%` }}
              />
              {/* Running Bar (Green) */}
              {rider.start_tick !== null && (
                <motion.div
                  className="absolute h-full bg-emerald-500/40 border-l border-emerald-500/20"
                  style={{ left: `${start}%`, width: `${Math.max(0, end - start)}%` }}
                  initial={false}
                  animate={{ left: `${start}%`, width: `${Math.max(0, end - start)}%` }}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
