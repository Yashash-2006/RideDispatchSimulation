# 🚖 Ride Dispatch Simulator

An interactive web-based Operating System Scheduling Simulator that visualizes classic CPU scheduling algorithms through a real-world ride-hailing dispatch system.

Instead of abstract processes and CPUs, the simulator models riders requesting rides, drivers acting as resources, and a dispatcher serving as the scheduler. This approach makes complex OS concepts easier to understand through engaging visualizations and real-time interactions.

## 🌟 Overview

Ride Dispatch Simulator transforms traditional Operating System scheduling algorithms into a dynamic city-wide ride allocation system. Users can observe how different scheduling strategies impact rider waiting times, driver utilization, system throughput, and overall efficiency.

The simulator is designed for students, educators, and developers who want to learn scheduling concepts through an intuitive and visually rich experience.

---

## ✨ Key Features

### 🧠 Multiple Scheduling Algorithms

Simulate and compare industry-standard scheduling techniques:

* **First Come First Serve (FCFS)**
* **Shortest Job First (SJF)**
* **Priority Scheduling**
* **Priority Scheduling with Aging**
* **Round Robin (Time Quantum Based)**

---

### 🗺️ Interactive City Map

Visualize the entire dispatch process in real time:

* Riders appear dynamically across the city
* Drivers move toward assigned riders
* Ride completion and destination tracking
* Smooth animations powered by Framer Motion
* Real-time state transitions and dispatch updates

---

### 📊 Gantt Chart Visualization

Understand scheduling behavior through a live execution timeline:

* Waiting periods
* Driver allocation intervals
* Process execution order
* Time-slice visualization for Round Robin
* Comparative analysis between algorithms

---

### 🎛️ Simulation Controls

Full control over the simulation environment:

* ▶️ Start
* ⏸️ Pause
* ⏭️ Step Execution
* 🔄 Reset Simulation
* ⚡ Adjustable Speed Control
* 🤖 Auto Rider Generation Toggle

---

### 📈 Performance Metrics

Monitor system performance in real time:

* Average Waiting Time
* Average Turnaround Time
* Throughput
* Driver Utilization
* Queue Length
* Starvation Detection Alerts
* Algorithm Efficiency Comparison

---

### 📜 Event Logging System

Track every significant simulation event:

* Rider arrivals
* Driver assignments
* Scheduling decisions
* Ride completions
* Priority changes due to aging
* Round Robin context switches

---

## 🖥️ OS Concepts Demonstrated

| Operating System Concept | Ride Dispatch Analogy             |
| ------------------------ | --------------------------------- |
| Process                  | Rider Request                     |
| CPU / Resource           | Driver                            |
| Scheduler                | Dispatch System                   |
| Arrival Time             | Ride Request Time                 |
| Burst Time               | Ride Duration                     |
| Priority                 | Rider Priority Level              |
| Aging                    | Priority Boost for Waiting Riders |
| Context Switching        | Driver Reassignment               |
| Preemption               | Round Robin Time Slicing          |
| Throughput               | Completed Rides                   |

This mapping provides an intuitive way to understand core Operating System scheduling principles.

---

## 🛠️ Technology Stack

### Frontend

* React 18
* Vite

### Styling

* Tailwind CSS

### Animations

* Framer Motion

### Icons

* Lucide React

---

## 🚀 Installation

### Clone the Repository

```bash
git clone <repository-url>
cd ride-dispatch-simulator
```

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:5173
```

---

## 📦 Production Build

Create an optimized production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

---

## 🎯 Educational Objectives

This simulator helps users understand:

* CPU Scheduling Algorithms
* Resource Allocation Strategies
* Process Starvation and Prevention
* Aging Mechanisms
* Preemptive vs Non-Preemptive Scheduling
* System Performance Metrics
* Scheduling Trade-offs

By visualizing these concepts through a ride-hailing system, learners can grasp scheduling behavior more intuitively than traditional textbook examples.

---

## 🌐 Live Demo

Try the simulator online:

**https://ride-dispatch-simulation.vercel.app/**

---

## 🔮 Future Enhancements

* Multi-driver scheduling pools
* Dynamic traffic simulation
* Deadlock visualization scenarios
* Multi-level feedback queues
* Shortest Remaining Time First (SRTF)
* Priority inversion demonstrations
* Comparative algorithm analytics dashboard
* Exportable simulation reports

---

## 🤝 Contributing

Contributions, feature requests, and suggestions are welcome. Feel free to fork the project, create a feature branch, and submit a pull request.

---

## 📄 License

This project is intended for educational and academic purposes. Customize the license section according to your repository requirements.
