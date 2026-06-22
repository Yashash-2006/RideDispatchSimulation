import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RideSystem } from './logic/SimulationEngine';
import Dashboard from './components/Dashboard';
import { Play, Pause, SkipForward, RotateCcw, Plus, Activity } from 'lucide-react';

export default function App() {
  const [system, setSystem] = useState(new RideSystem());
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(700);
  const simRef = useRef(new RideSystem());

  const tickSimulation = useCallback(() => {
    simRef.current.tick();
    setSystem(simRef.current.clone());
  }, []);

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        tickSimulation();
      }, speed);
    }
    return () => clearInterval(interval);
  }, [isRunning, speed, tickSimulation]);

  const toggleSimulation = () => setIsRunning(!isRunning);
  
  const stepSimulation = () => {
    if (!isRunning) tickSimulation();
  };

  const resetSimulation = () => {
    setIsRunning(false);
    simRef.current.reset();
    setSystem(simRef.current.clone());
  };

  const addRider = () => {
    simRef.current.add_rider();
    setSystem(simRef.current.clone());
  };

  const changeScheduler = (algo) => {
    simRef.current.scheduler = algo;
    simRef.current._log(`Scheduler changed → ${algo}`);
    setSystem(simRef.current.clone());
  };

  const toggleAutoSpawn = () => {
    simRef.current.auto_spawn = !simRef.current.auto_spawn;
    setSystem(simRef.current.clone());
  };

  return (
    <div className="h-screen bg-background text-gray-100 flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="h-14 flex items-center justify-between px-6 border-b border-white/5 bg-panel/50 backdrop-blur-md z-50">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-accent/20 rounded-lg">
            <Activity className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Ride Dispatch Simulator</h1>
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">OS Scheduling Visualization</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-xs font-mono bg-black/30 px-4 py-1.5 rounded-full border border-white/5">
            <span className="text-gray-400">TICK <span className="text-accent font-bold">{system.tick_count}</span></span>
            <span className="w-px h-3 bg-white/10" />
            <span className="text-gray-400">RIDERS <span className="text-rider_running font-bold">{system.riders.length}</span></span>
            <span className="w-px h-3 bg-white/10" />
            <span className="text-gray-400 font-bold uppercase tracking-tighter">ALGO <span className="text-driver_busy ml-1">{system.scheduler}</span></span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden p-4 max-w-[1800px] mx-auto w-full">
        <Dashboard 
          system={system} 
          isRunning={isRunning}
          toggleSimulation={toggleSimulation}
          stepSimulation={stepSimulation}
          resetSimulation={resetSimulation}
          addRider={addRider}
          changeScheduler={changeScheduler}
          toggleAutoSpawn={toggleAutoSpawn}
          speed={speed}
          setSpeed={setSpeed}
        />
      </main>

      {/* Footer Controls */}
      <footer className="h-16 border-t border-white/5 bg-panel/80 backdrop-blur-md flex items-center justify-center px-6">
        <div className="flex items-center gap-3 bg-black/20 p-1.5 rounded-2xl border border-white/5 shadow-2xl scale-90 sm:scale-100">
          <button 
            onClick={resetSimulation}
            className="p-2.5 hover:bg-white/5 rounded-xl transition-colors text-gray-400 hover:text-white"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          
          <button 
            onClick={stepSimulation}
            disabled={isRunning}
            className="p-2.5 hover:bg-white/5 rounded-xl transition-colors text-gray-400 hover:text-white disabled:opacity-30"
            title="Step"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button 
            onClick={toggleSimulation}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all transform active:scale-95 ${
              isRunning 
                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' 
                : 'bg-accent text-white shadow-lg shadow-accent/20'
            }`}
          >
            {isRunning ? (
              <><Pause className="w-4 h-4 fill-current" /> PAUSE</>
            ) : (
              <><Play className="w-4 h-4 fill-current" /> START</>
            )}
          </button>

          <div className="w-px h-6 bg-white/10 mx-1" />

          <button 
            onClick={addRider}
            className="flex items-center gap-2 px-6 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl font-bold text-sm transition-all border border-white/5"
          >
            <Plus className="w-4 h-4" /> ADD RIDER
          </button>
        </div>
      </footer>
    </div>
  );
}
