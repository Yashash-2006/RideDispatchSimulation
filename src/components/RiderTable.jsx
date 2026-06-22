import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RiderTable({ system }) {
  const active = system.riders.filter(r => r.state !== 'done');
  const done = [...system.completed].reverse().slice(0, 10);
  const allToShow = [...active, ...done];

  return (
    <div className="w-full h-full overflow-y-auto custom-scrollbar">
      <table className="w-full text-left text-xs border-collapse">
        <thead className="sticky top-0 bg-panel/80 backdrop-blur-md z-10">
          <tr className="text-gray-500 font-bold border-b border-white/5 uppercase tracking-wider">
            <th className="p-4 text-center">ID</th>
            <th className="p-4">Status</th>
            <th className="p-4 text-center">Prio</th>
            <th className="p-4 text-center">Wait</th>
            <th className="p-4 text-center">Driver</th>
            <th className="p-4 text-center">Dist</th>
            <th className="p-4 text-right">Rem</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          <AnimatePresence initial={false}>
            {allToShow.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-8 text-center text-gray-600 italic">No riders in the system yet.</td>
              </tr>
            ) : (
              allToShow.map((rider) => (
                <motion.tr
                  key={`row-${rider.rid}-${rider.state}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  layout
                  className="hover:bg-white/5 transition-colors group"
                >
                  <td className="p-4 font-mono font-bold text-gray-300 text-center">R{rider.rid}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-md font-bold text-[10px] uppercase tracking-tighter ${getStatusStyle(rider.state)}`}>
                      {rider.state}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-center">{rider.priority}</td>
                  <td className="p-4 font-mono text-center">{rider.wait}</td>
                  <td className="p-4 font-mono text-gray-400 text-center">{rider.assigned_driver ? `D${rider.assigned_driver}` : '—'}</td>
                  <td className="p-4 font-mono text-gray-400 text-center">{rider.ride_distance}</td>
                  <td className="p-4 text-right font-mono font-bold">
                    {rider.state === 'running' ? (
                      <span className="text-rider_running">{rider.remaining}</span>
                    ) : '—'}
                  </td>
                </motion.tr>
              ))
            )}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}

function getStatusStyle(state) {
  switch (state) {
    case 'waiting': return 'bg-red-500/10 text-red-400 border border-red-500/20';
    case 'running': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    case 'preempted': return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
    case 'done': return 'bg-gray-500/10 text-gray-400 border border-gray-500/20';
    default: return 'bg-gray-500/10 text-gray-400';
  }
}
