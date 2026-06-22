import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CONSTANTS } from '../logic/SimulationEngine';

export default function MapView({ system }) {
  const { riders, drivers, running } = system;
  const max = CONSTANTS.MAX_COORD;

  const scale = (val) => (val / max) * 100;

  return (
    <div className="w-full h-full p-4">
      <svg 
        viewBox="0 0 100 100" 
        className="w-full h-full rounded-xl overflow-visible"
        style={{ filter: 'drop-shadow(0 0 20px rgba(0,0,0,0.5))' }}
      >
        {/* Grid Lines */}
        {Array.from({ length: 6 }).map((_, i) => (
          <React.Fragment key={i}>
            <line x1={i * 20} y1="0" x2={i * 20} y2="100" stroke="rgba(255,255,255,0.03)" strokeWidth="0.2" />
            <line x1="0" y1={i * 20} x2="100" y2={i * 20} stroke="rgba(255,255,255,0.03)" strokeWidth="0.2" />
          </React.Fragment>
        ))}

        {/* Connection Lines for Running Rides */}
        <AnimatePresence>
          {running.map(([rider, driver]) => (
            <motion.line
              key={`line-${rider.rid}-${driver.did}`}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              x1={scale(driver.x)}
              y1={scale(driver.y)}
              x2={scale(rider.x)}
              y2={scale(rider.y)}
              stroke="#00e676"
              strokeWidth="0.5"
              strokeDasharray="1,1"
              className="opacity-50"
            />
          ))}
        </AnimatePresence>

        {/* Riders and Destinations */}
        <AnimatePresence>
          {riders.filter(r => r.state !== 'done').map(rider => (
            <React.Fragment key={`rider-group-${rider.rid}`}>
              {/* Destination Marker */}
              <motion.rect
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.3 }}
                exit={{ scale: 0, opacity: 0 }}
                x={scale(rider.dest_x) - 1}
                y={scale(rider.dest_y) - 1}
                width="2"
                height="2"
                fill={getColor(rider.state)}
                rx="0.5"
              />
              <motion.line 
                x1={scale(rider.x)}
                y1={scale(rider.y)}
                x2={scale(rider.dest_x)}
                y2={scale(rider.dest_y)}
                stroke={getColor(rider.state)}
                strokeWidth="0.1"
                strokeDasharray="0.5,0.5"
                opacity="0.2"
              />

              {/* Rider Dot */}
              <motion.g
                initial={{ scale: 0 }}
                animate={{ 
                  x: scale(rider.x), 
                  y: scale(rider.y),
                  scale: 1 
                }}
                transition={{ type: 'spring', damping: 20, stiffness: 100 }}
              >
                <circle
                  r="1.5"
                  fill={getColor(rider.state)}
                  stroke="white"
                  strokeWidth="0.3"
                  className="shadow-xl"
                />
                <text 
                  y="-2.5" 
                  fontSize="2" 
                  fill="white" 
                  textAnchor="middle" 
                  className="font-bold pointer-events-none select-none"
                >
                  R{rider.rid}
                </text>
              </motion.g>
            </React.Fragment>
          ))}
        </AnimatePresence>

        {/* Drivers */}
        {drivers.map(driver => (
          <motion.g
            key={`driver-${driver.did}`}
            animate={{ 
              x: scale(driver.x), 
              y: scale(driver.y) 
            }}
            transition={{ type: 'spring', damping: 25, stiffness: 120 }}
          >
            {/* Diamond Shape */}
            <path
              d="M 0 -2 L 2 0 L 0 2 L -2 0 Z"
              fill={driver.free ? '#448aff' : '#ffab00'}
              stroke="white"
              strokeWidth="0.3"
            />
            <text 
              y="-3.5" 
              fontSize="2" 
              fill={driver.free ? '#448aff' : '#ffab00'} 
              textAnchor="middle" 
              className="font-black pointer-events-none select-none"
            >
              D{driver.did}
            </text>
          </motion.g>
        ))}
      </svg>
    </div>
  );
}

function getColor(state) {
  switch(state) {
    case 'waiting': return '#ff5252';
    case 'running': return '#00e676';
    case 'preempted': return '#b388ff';
    case 'done': return '#546e7a';
    default: return '#ff5252';
  }
}
