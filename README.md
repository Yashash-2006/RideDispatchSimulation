# Ride Dispatch Simulator — Web Prototype

A modern, interactive web-based simulation of Operating System scheduling algorithms using a ride-hailing dispatch analogy.

## Features
- **Scheduling Algorithms**: FCFS, Priority (with Aging), SJF, and Round Robin.
- **Real-time Visualization**:
  - **City Map**: 2D grid showing riders, drivers, and destinations with smooth Framer Motion animations.
  - **Gantt Chart**: Visual representation of process (rider) wait and execution times.
- **Interactive Controls**: Start, Pause, Step, and Reset. Adjust simulation speed and toggle auto-spawning.
- **Live Metrics**: Average Waiting Time, Turnaround Time, Throughput, Utilization, and Starvation detection.
- **Event Log**: Detailed history of all simulation events.

## Tech Stack
- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

## OS Concepts Mapped
- **Riders**: Processes (with arrival time, service time, and priority).
- **Drivers**: Resources (CPUs/Units).
- **Scheduler**: The Dispatch Algorithm.
- **Aging**: Incrementing priority for waiting processes to prevent starvation.
- **Preemption**: Round Robin time-slicing logic.
