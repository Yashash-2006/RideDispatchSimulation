/**
 * SimulationEngine.js
 * 
 * STRICT CONVERSION from Python ride_dispatch_simulator.py
 * Preserves all logic, constants, and class structures.
 */

// Constants from Python
export const CONSTANTS = {
    MAP_W: 520,
    MAP_H: 400,
    RIDE_DURATION: 4,
    RR_QUANTUM: 2,
    AGING_THRESHOLD: 3,
    STARVATION_THRESHOLD: 8,
    NUM_DRIVERS: 5,
    MAX_COORD: 50
};

export class Rider {
    static _id_counter = 0;

    constructor(x = null, y = null, dest_x = null, dest_y = null, priority = null) {
        Rider._id_counter += 1;
        this.rid = Rider._id_counter;
        
        this.x = x !== null ? x : Math.floor(Math.random() * (CONSTANTS.MAX_COORD - 4)) + 2;
        this.y = y !== null ? y : Math.floor(Math.random() * (CONSTANTS.MAX_COORD - 4)) + 2;
        this.dest_x = dest_x !== null ? dest_x : Math.floor(Math.random() * (CONSTANTS.MAX_COORD - 4)) + 2;
        this.dest_y = dest_y !== null ? dest_y : Math.floor(Math.random() * (CONSTANTS.MAX_COORD - 4)) + 2;
        
        this.priority = priority !== null ? priority : Math.floor(Math.random() * 5) + 1;
        this.base_priority = this.priority;
        
        this.wait = 0;
        this.state = "waiting";
        this.arrival_tick = 0;
        this.start_tick = null;
        this.end_tick = null;
        this.assigned_driver = null;
        this.ride_distance = this._calc_dist();
        this.remaining = CONSTANTS.RIDE_DURATION;
        this.total_service = CONSTANTS.RIDE_DURATION;
    }

    _calc_dist() {
        return Number(Math.sqrt(Math.pow(this.dest_x - this.x, 2) + Math.pow(this.dest_y - this.y, 2)).toFixed(1));
    }

    static reset_counter() {
        Rider._id_counter = 0;
    }
}

export class Driver {
    constructor(did, x = null, y = null) {
        this.did = did;
        this.x = x !== null ? x : Math.floor(Math.random() * (CONSTANTS.MAX_COORD - 4)) + 2;
        this.y = y !== null ? y : Math.floor(Math.random() * (CONSTANTS.MAX_COORD - 4)) + 2;
        this.home_x = this.x;
        this.home_y = this.y;
        this.free = true;
        this.busy_ticks = 0;
        this.total_ticks = 0;
        this.current_rider = null;
    }
}

export class RideSystem {
    constructor() {
        this.tick_count = 0;
        this.riders = [];
        this.queue = [];
        this.running = []; // (rider, driver, start_tick)
        this.completed = [];
        this.preempted = [];
        this.drivers = Array.from({ length: CONSTANTS.NUM_DRIVERS }, (_, i) => new Driver(i + 1));
        this.scheduler = "FCFS";
        this.auto_spawn = false;
        this.auto_spawn_interval = 3;
        this.log = [];
    }

    _log(msg) {
        const tickStr = String(this.tick_count).padStart(3, ' ');
        this.log.push(`[T=${tickStr}] ${msg}`);
    }

    reset() {
        Rider.reset_counter();
        // Re-initialize manually to preserve references if needed, 
        // but for React state updates, usually a fresh object is better.
        this.tick_count = 0;
        this.riders = [];
        this.queue = [];
        this.running = [];
        this.completed = [];
        this.preempted = [];
        this.drivers = Array.from({ length: CONSTANTS.NUM_DRIVERS }, (_, i) => new Driver(i + 1));
        this.scheduler = "FCFS";
        this.auto_spawn = false;
        this.log = [];
    }

    static dist(x1, y1, x2, y2) {
        return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
    }

    add_rider() {
        const r = new Rider();
        r.arrival_tick = this.tick_count;
        this.riders.push(r);
        this.queue.push(r);
        this._log(`Rider R${r.rid} arrived  (prio=${r.priority}, dist=${r.ride_distance})`);
        return r;
    }

    _aging() {
        for (const r of this.queue) {
            r.wait += 1;
            if (r.wait > CONSTANTS.AGING_THRESHOLD && r.priority < 10) {
                r.priority += 1;
                this._log(`Rider R${r.rid} aged → priority ${r.priority}`);
            }
        }
    }

    _schedule() {
        if (this.scheduler === "Priority") {
            this.queue.sort((a, b) => b.priority - a.priority);
        } else if (this.scheduler === "SJF") {
            this.queue.sort((a, b) => a.ride_distance - b.ride_distance);
        }
        // FCFS & Round Robin keep arrival order (FIFO)
    }

    _nearest_driver(rider) {
        let best = null;
        let best_dist = Infinity;
        for (const d of this.drivers) {
            if (d.free) {
                const dd = RideSystem.dist(d.x, d.y, rider.x, rider.y);
                if (dd < best_dist) {
                    best_dist = dd;
                    best = d;
                }
            }
        }
        return best;
    }

    _assign() {
        const assigned = [];
        // Create a copy for iteration like Python's list(self.queue)
        const queueCopy = [...this.queue];
        
        for (const r of queueCopy) {
            const d = this._nearest_driver(r);
            if (d === null) {
                break;
            }
            d.free = false;
            d.current_rider = r;
            r.state = "running";
            r.assigned_driver = d.did;
            if (r.start_tick === null) {
                r.start_tick = this.tick_count;
            }
            this.running.push([r, d, this.tick_count]);
            assigned.push(r);
            this._log(`Rider R${r.rid} → Driver D${d.did}  (algo=${this.scheduler})`);
        }
        
        for (const r of assigned) {
            const index = this.queue.indexOf(r);
            if (index > -1) {
                this.queue.splice(index, 1);
            }
        }
    }

    _progress() {
        const still_running = [];
        for (const [rider, driver, start] of this.running) {
            rider.remaining -= 1;
            driver.busy_ticks += 1;

            if (rider.remaining <= 0) {
                // ride complete
                driver.free = true;
                driver.current_rider = null;
                rider.state = "done";
                rider.end_tick = this.tick_count;
                this.completed.push(rider);
                this._log(`Rider R${rider.rid} completed  (wait=${rider.wait}, turnaround=${rider.end_tick - rider.arrival_tick})`);
            } else {
                // Round Robin preemption check
                if (this.scheduler === "Round Robin") {
                    const elapsed = this.tick_count - start;
                    if (elapsed >= CONSTANTS.RR_QUANTUM && rider.remaining > 0) {
                        // preempt
                        driver.free = true;
                        driver.current_rider = null;
                        rider.state = "preempted";
                        rider.assigned_driver = null;
                        this.queue.push(rider); // re-queue
                        this._log(`Rider R${rider.rid} preempted (RR quantum), remaining=${rider.remaining}`);
                        continue;
                    }
                }
                still_running.push([rider, driver, start]);
            }
        }
        this.running = still_running;
    }

    _auto_spawn_logic() {
        if (this.auto_spawn && this.tick_count % this.auto_spawn_interval === 0) {
            this.add_rider();
        }
    }

    tick() {
        this.tick_count += 1;
        for (const d of this.drivers) {
            d.total_ticks += 1;
        }
        this._auto_spawn_logic();
        this._aging();
        this._schedule();
        this._progress();
        this._assign();
    }

    stats() {
        const completed = this.completed;
        const n = completed.length;
        if (n === 0) {
            return {
                "avg_wait": 0, "avg_turnaround": 0,
                "throughput": 0, "utilization": 0,
                "starvation": 0, "completed": 0,
                "in_queue": this.queue.length, "running": this.running.length,
            };
        }
        const avg_wait = completed.reduce((sum, r) => sum + r.wait, 0) / n;
        const avg_ta = completed.reduce((sum, r) => sum + (r.end_tick - r.arrival_tick), 0) / n;
        const throughput = n / Math.max(this.tick_count, 1);
        const total_busy = this.drivers.reduce((sum, d) => sum + d.busy_ticks, 0);
        const total_total = this.drivers.reduce((sum, d) => sum + d.total_ticks, 0);
        const utilization = (total_busy / Math.max(total_total, 1)) * 100;
        const starvation = this.queue.filter(r => r.wait > CONSTANTS.STARVATION_THRESHOLD).length;
        
        return {
            "avg_wait": Number(avg_wait.toFixed(2)),
            "avg_turnaround": Number(avg_ta.toFixed(2)),
            "throughput": Number(throughput.toFixed(3)),
            "utilization": Number(utilization.toFixed(1)),
            "starvation": starvation,
            "completed": n,
            "in_queue": this.queue.length,
            "running": this.running.length,
        };
    }

    clone() {
        const newSystem = new RideSystem();
        Object.assign(newSystem, this);
        return newSystem;
    }
}
