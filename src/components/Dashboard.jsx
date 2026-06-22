import React from 'react';
import MapView from './MapView';
import StatsPanel from './StatsPanel';
import RiderTable from './RiderTable';
import GanttChart from './GanttChart';
import EventLog from './EventLog';
import { Settings2, Zap, Activity } from 'lucide-react';

export default function Dashboard({ 
  system, 
  isRunning, 
  toggleSimulation, 
  stepSimulation, 
  resetSimulation, 
  addRider, 
  changeScheduler, 
  toggleAutoSpawn,
  speed,
  setSpeed
}) {
  return (
    <div className="grid grid-cols-12 gap-4 h-full overflow-hidden">
      {/* Left Column: Map and Gantt */}
      <div className="col-span-12 lg:col-span-7 flex flex-col gap-4 overflow-hidden h-full">
        {/* Map Container */}
        <div className="flex-[2] bg-panel/40 rounded-2xl border border-white/5 overflow-hidden flex flex-col shadow-inner min-h-0">
          <div className="px-4 py-2 flex items-center justify-between border-b border-white/5 bg-panel/20">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-accent" />
              <h2 className="font-bold text-sm">City Map Dispatch</h2>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-medium text-gray-500">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-driver_free" /> Free
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-driver_busy" /> Busy
              </div>
            </div>
          </div>
          <div className="flex-1 relative bg-black/40 min-h-0">
            <MapView system={system} />
          </div>
        </div>

        {/* Gantt Chart Container */}
        <div className="flex-1 max-h-[200px] bg-panel/40 rounded-2xl border border-white/5 overflow-hidden flex flex-col shadow-inner min-h-0">
          <div className="px-4 py-2 flex items-center justify-between border-b border-white/5 bg-panel/20">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-rider_running" />
              <h2 className="font-bold text-sm">Scheduling Gantt</h2>
            </div>
          </div>
          <div className="flex-1 overflow-x-auto custom-scrollbar p-3 min-h-0">
            <GanttChart system={system} />
          </div>
        </div>
      </div>

      {/* Right Column: Stats, Controls, and Logs */}
      <div className="col-span-12 lg:col-span-5 flex flex-col gap-4 overflow-hidden h-full">
        {/* Stats Panel */}
        <div className="flex-shrink-0">
          <StatsPanel stats={system.stats()} />
        </div>

        {/* Configuration Panel */}
        <div className="bg-panel/40 rounded-2xl border border-white/5 p-4 space-y-4 shadow-inner flex-shrink-0">
          <div className="flex items-center gap-2 mb-1">
            <Settings2 className="w-4 h-4 text-accent" />
            <h2 className="font-bold text-sm">Settings</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Algorithm</label>
              <select 
                value={system.scheduler}
                onChange={(e) => changeScheduler(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-accent/50 transition-all cursor-pointer"
              >
                <option value="FCFS">FCFS</option>
                <option value="Priority">Priority (Aging)</option>
                <option value="SJF">SJF</option>
                <option value="Round Robin">Round Robin</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Tick Speed ({speed}ms)</label>
              <div className="flex items-center gap-2 h-8">
                <input 
                  type="range" 
                  min="100" 
                  max="2000" 
                  step="100"
                  value={speed}
                  onChange={(e) => setSpeed(parseInt(e.target.value))}
                  className="flex-1 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-black/20 rounded-xl border border-white/5">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${system.auto_spawn ? 'bg-accent/20 text-accent' : 'bg-gray-800 text-gray-500'}`}>
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold">Auto-Spawn</p>
                <p className="text-[10px] text-gray-500">Every 3 ticks</p>
              </div>
            </div>
            <button 
              onClick={toggleAutoSpawn}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${system.auto_spawn ? 'bg-accent' : 'bg-gray-700'}`}
            >
              <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${system.auto_spawn ? 'translate-x-5' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        {/* Rider Status Table */}
        <div className="flex-1 bg-panel/40 rounded-2xl border border-white/5 overflow-hidden flex flex-col shadow-inner min-h-0">
          <div className="px-4 py-2 border-b border-white/5 bg-panel/20">
            <h2 className="font-bold text-[10px] uppercase tracking-wider text-gray-400">Live Rider Status</h2>
          </div>
          <div className="flex-1 overflow-hidden relative min-h-0">
            <RiderTable system={system} />
          </div>
        </div>

        {/* Event Log */}
        <div className="h-32 bg-black/40 rounded-2xl border border-white/5 overflow-hidden flex flex-col shadow-inner flex-shrink-0">
           <EventLog log={system.log} />
        </div>
      </div>
    </div>
  );
}
