import React, { useEffect, useRef } from 'react';

export default function EventLog({ log }) {
  const logEndRef = useRef(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [log]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 bg-black/40 border-b border-white/5 text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center justify-between">
        <span>System Event Log</span>
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-1 font-mono text-[10px] custom-scrollbar">
        {log.slice(-50).map((entry, idx) => {
          const isTick = entry.includes('arrived');
          const isComplete = entry.includes('completed');
          const isPreempt = entry.includes('preempted');
          
          return (
            <div 
              key={idx} 
              className={`leading-relaxed ${
                isComplete ? 'text-emerald-400 font-bold' : 
                isPreempt ? 'text-purple-400' : 
                isTick ? 'text-blue-400' : 'text-gray-500'
              }`}
            >
              <span className="opacity-40 mr-2">{entry.split(']')[0]}]</span>
              {entry.split(']')[1]}
            </div>
          );
        })}
        <div ref={logEndRef} />
      </div>
    </div>
  );
}
