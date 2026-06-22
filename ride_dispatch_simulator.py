"""
Ride Dispatch Simulator — OS Course Project
=============================================
Maps Operating System scheduling & resource-management concepts
to a real-world ride-hailing dispatch scenario.

OS Concept   →  Ride Analogy
─────────────────────────────
Process      →  Rider (ride request)
Resource     →  Driver (vehicle)
Scheduler    →  Dispatch Algorithm
Aging        →  Priority boost for long-waiting riders
Starvation   →  Rider waiting beyond threshold

Scheduling Algorithms Implemented:
  1. FCFS   — First-Come, First-Served
  2. Priority — Highest priority dispatched first (with aging)
  3. SJF   — Shortest Job First (by estimated ride distance)
  4. Round Robin — Time-quantum based; incomplete rides re-queued
"""

import tkinter as tk
from tkinter import ttk, font as tkfont
import random
import math
import time as _time

# ═══════════════════════════════════════════════════════════════
#  CONSTANTS
# ═══════════════════════════════════════════════════════════════
MAP_W, MAP_H = 520, 400
GANTT_W, GANTT_H = 440, 140
RIDE_DURATION = 4           # ticks for a full ride
RR_QUANTUM = 2              # Round-Robin time quantum
AGING_THRESHOLD = 3         # ticks before aging kicks in
STARVATION_THRESHOLD = 8    # ticks to flag starvation
NUM_DRIVERS = 5
MAX_COORD = 50              # map logical coordinate range

# ── Colours ──
BG           = "#1a1a2e"
BG_PANEL     = "#16213e"
BG_CARD      = "#0f3460"
ACCENT       = "#e94560"
ACCENT2      = "#533483"
TEXT          = "#eaeaea"
TEXT_DIM     = "#8892b0"
GREEN        = "#00e676"
AMBER        = "#ffab00"
RED          = "#ff5252"
BLUE         = "#448aff"
GRAY         = "#546e7a"
CYAN         = "#00e5ff"
PURPLE       = "#b388ff"

STATE_COLORS = {
    "waiting":  RED,
    "assigned": AMBER,
    "running":  GREEN,
    "preempted": PURPLE,
    "done":     GRAY,
}

ALGO_COLORS = {
    "FCFS":        "#448aff",
    "Priority":    "#e94560",
    "SJF":         "#00e676",
    "Round Robin": "#ffab00",
}

# ═══════════════════════════════════════════════════════════════
#  DATA CLASSES
# ═══════════════════════════════════════════════════════════════
class Rider:
    """Represents a process (ride request)."""
    _id_counter = 0

    def __init__(self, x=None, y=None, dest_x=None, dest_y=None, priority=None):
        Rider._id_counter += 1
        self.rid = Rider._id_counter
        self.x = x if x is not None else random.randint(2, MAX_COORD - 2)
        self.y = y if y is not None else random.randint(2, MAX_COORD - 2)
        self.dest_x = dest_x if dest_x is not None else random.randint(2, MAX_COORD - 2)
        self.dest_y = dest_y if dest_y is not None else random.randint(2, MAX_COORD - 2)
        self.priority = priority if priority is not None else random.randint(1, 5)
        self.base_priority = self.priority
        self.wait = 0                   # ticks in queue
        self.state = "waiting"
        self.arrival_tick = 0           # set when added
        self.start_tick = None          # when ride starts
        self.end_tick = None            # when ride completes
        self.assigned_driver = None
        self.ride_distance = self._calc_dist()
        self.remaining = RIDE_DURATION  # remaining service ticks
        self.total_service = RIDE_DURATION

    def _calc_dist(self):
        return round(math.sqrt((self.dest_x - self.x)**2 +
                               (self.dest_y - self.y)**2), 1)

    @classmethod
    def reset_counter(cls):
        cls._id_counter = 0


class Driver:
    """Represents a resource (driver/vehicle)."""
    def __init__(self, did, x=None, y=None):
        self.did = did
        self.x = x if x is not None else random.randint(2, MAX_COORD - 2)
        self.y = y if y is not None else random.randint(2, MAX_COORD - 2)
        self.home_x = self.x
        self.home_y = self.y
        self.free = True
        self.busy_ticks = 0
        self.total_ticks = 0
        self.current_rider = None


# ═══════════════════════════════════════════════════════════════
#  SIMULATION ENGINE
# ═══════════════════════════════════════════════════════════════
class RideSystem:
    def __init__(self):
        self.tick_count = 0
        self.riders = []            # all riders ever
        self.queue = []             # waiting queue
        self.running = []           # (rider, driver, start_tick)
        self.completed = []
        self.preempted = []         # Round-Robin preempted list
        self.drivers = [Driver(i + 1) for i in range(NUM_DRIVERS)]
        self.scheduler = "FCFS"
        self.auto_spawn = False
        self.auto_spawn_interval = 3
        self.log = []               # event log entries

    def _log(self, msg):
        self.log.append(f"[T={self.tick_count:>3}] {msg}")

    def reset(self):
        Rider.reset_counter()
        self.__init__()

    # ── Distance helper ──
    @staticmethod
    def dist(x1, y1, x2, y2):
        return math.sqrt((x1 - x2)**2 + (y1 - y2)**2)

    # ── Add a rider ──
    def add_rider(self):
        r = Rider()
        r.arrival_tick = self.tick_count
        self.riders.append(r)
        self.queue.append(r)
        self._log(f"Rider R{r.rid} arrived  (prio={r.priority}, dist={r.ride_distance})")
        return r

    # ── Aging ──
    def _aging(self):
        for r in self.queue:
            r.wait += 1
            if r.wait > AGING_THRESHOLD and r.priority < 10:
                r.priority += 1
                self._log(f"Rider R{r.rid} aged → priority {r.priority}")

    # ── Schedule / sort the queue ──
    def _schedule(self):
        if self.scheduler == "Priority":
            self.queue.sort(key=lambda r: -r.priority)
        elif self.scheduler == "SJF":
            self.queue.sort(key=lambda r: r.ride_distance)
        # FCFS & Round Robin keep arrival order (FIFO)

    # ── Find nearest free driver to a rider ──
    def _nearest_driver(self, rider):
        best = None
        best_dist = float('inf')
        for d in self.drivers:
            if d.free:
                dd = self.dist(d.x, d.y, rider.x, rider.y)
                if dd < best_dist:
                    best_dist = dd
                    best = d
        return best

    # ── Assign riders from queue to free drivers ──
    def _assign(self):
        assigned = []
        for r in list(self.queue):
            d = self._nearest_driver(r)
            if d is None:
                break
            d.free = False
            d.current_rider = r
            r.state = "running"
            r.assigned_driver = d.did
            if r.start_tick is None:
                r.start_tick = self.tick_count
            self.running.append((r, d, self.tick_count))
            assigned.append(r)
            self._log(f"Rider R{r.rid} → Driver D{d.did}  (algo={self.scheduler})")
        for r in assigned:
            self.queue.remove(r)

    # ── Complete / progress rides ──
    def _progress(self):
        still_running = []
        for r, d, start in self.running:
            r.remaining -= 1
            d.busy_ticks += 1

            if r.remaining <= 0:
                # ride complete
                d.free = True
                d.current_rider = None
                r.state = "done"
                r.end_tick = self.tick_count
                self.completed.append(r)
                self._log(f"Rider R{r.rid} completed  (wait={r.wait}, turnaround={r.end_tick - r.arrival_tick})")
            else:
                # Round Robin preemption check
                if self.scheduler == "Round Robin":
                    elapsed = self.tick_count - start
                    if elapsed >= RR_QUANTUM and r.remaining > 0:
                        # preempt
                        d.free = True
                        d.current_rider = None
                        r.state = "preempted"
                        r.assigned_driver = None
                        self.queue.append(r)  # re-queue
                        self._log(f"Rider R{r.rid} preempted (RR quantum), remaining={r.remaining}")
                        continue
                still_running.append((r, d, start))

        self.running = still_running

    # ── Auto-spawn ──
    def _auto_spawn(self):
        if self.auto_spawn and self.tick_count % self.auto_spawn_interval == 0:
            self.add_rider()

    # ── Tick ──
    def tick(self):
        self.tick_count += 1
        for d in self.drivers:
            d.total_ticks += 1
        self._auto_spawn()
        self._aging()
        self._schedule()
        self._progress()
        self._assign()

    # ── Stats ──
    def stats(self):
        completed = self.completed
        n = len(completed)
        if n == 0:
            return {
                "avg_wait": 0, "avg_turnaround": 0,
                "throughput": 0, "utilization": 0,
                "starvation": 0, "completed": 0,
                "in_queue": len(self.queue), "running": len(self.running),
            }
        avg_wait = sum(r.wait for r in completed) / n
        avg_ta = sum((r.end_tick - r.arrival_tick) for r in completed) / n
        throughput = n / max(self.tick_count, 1)
        total_busy = sum(d.busy_ticks for d in self.drivers)
        total_total = sum(d.total_ticks for d in self.drivers)
        utilization = (total_busy / max(total_total, 1)) * 100
        starvation = sum(1 for r in self.queue if r.wait > STARVATION_THRESHOLD)
        return {
            "avg_wait": round(avg_wait, 2),
            "avg_turnaround": round(avg_ta, 2),
            "throughput": round(throughput, 3),
            "utilization": round(utilization, 1),
            "starvation": starvation,
            "completed": n,
            "in_queue": len(self.queue),
            "running": len(self.running),
        }


# ═══════════════════════════════════════════════════════════════
#  TOOLTIP HELPER
# ═══════════════════════════════════════════════════════════════
class ToolTip:
    def __init__(self, widget, text=""):
        self.widget = widget
        self.text = text
        self.tip_window = None
        widget.bind("<Enter>", self.show)
        widget.bind("<Leave>", self.hide)

    def show(self, event=None):
        if self.tip_window or not self.text:
            return
        x = self.widget.winfo_rootx() + 20
        y = self.widget.winfo_rooty() + 20
        self.tip_window = tw = tk.Toplevel(self.widget)
        tw.wm_overrideredirect(True)
        tw.wm_geometry(f"+{x}+{y}")
        label = tk.Label(tw, text=self.text, justify="left",
                         background="#222", foreground=TEXT,
                         relief="solid", borderwidth=1,
                         font=("Consolas", 9), padx=6, pady=4)
        label.pack()

    def hide(self, event=None):
        if self.tip_window:
            self.tip_window.destroy()
            self.tip_window = None


# ═══════════════════════════════════════════════════════════════
#  GUI APP
# ═══════════════════════════════════════════════════════════════
class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("⚙ Ride Dispatch Simulator — OS Scheduling")
        self.geometry("1200x780")
        self.minsize(1080, 700)
        self.configure(bg=BG)
        self.system = RideSystem()
        self.sim_running = False
        self.speed = 700            # ms per tick
        self._after_id = None

        self._setup_styles()
        self._build_ui()

    # ── ttk Dark Theme ──
    def _setup_styles(self):
        style = ttk.Style(self)
        style.theme_use("clam")

        style.configure(".", background=BG, foreground=TEXT,
                        fieldbackground=BG_PANEL, borderwidth=0)
        style.configure("TFrame", background=BG)
        style.configure("Card.TFrame", background=BG_CARD)
        style.configure("TLabel", background=BG, foreground=TEXT,
                        font=("Segoe UI", 10))
        style.configure("Header.TLabel", background=BG, foreground=TEXT,
                        font=("Segoe UI", 18, "bold"))
        style.configure("Sub.TLabel", background=BG, foreground=TEXT_DIM,
                        font=("Segoe UI", 9))
        style.configure("Stat.TLabel", background=BG_CARD, foreground=CYAN,
                        font=("Consolas", 13, "bold"))
        style.configure("StatTitle.TLabel", background=BG_CARD, foreground=TEXT_DIM,
                        font=("Segoe UI", 8))

        # Buttons
        style.configure("Accent.TButton", background=ACCENT, foreground="white",
                        font=("Segoe UI", 10, "bold"), padding=(14, 6))
        style.map("Accent.TButton",
                  background=[("active", "#c0392b"), ("disabled", GRAY)])

        style.configure("TButton", background=BG_CARD, foreground=TEXT,
                        font=("Segoe UI", 10), padding=(12, 6))
        style.map("TButton",
                  background=[("active", ACCENT2), ("disabled", GRAY)])

        # Combobox
        style.configure("TCombobox", fieldbackground=BG_PANEL,
                        background=BG_CARD, foreground=TEXT,
                        selectbackground=ACCENT2, selectforeground=TEXT)

        # Treeview
        style.configure("Treeview", background=BG_PANEL, foreground=TEXT,
                        fieldbackground=BG_PANEL, rowheight=26,
                        font=("Consolas", 10))
        style.configure("Treeview.Heading", background=BG_CARD,
                        foreground=CYAN, font=("Segoe UI", 10, "bold"))
        style.map("Treeview", background=[("selected", ACCENT2)])

        # Scale
        style.configure("TScale", background=BG, troughcolor=BG_PANEL)

        # Radiobutton / Checkbutton
        style.configure("TRadiobutton", background=BG, foreground=TEXT,
                        font=("Segoe UI", 10))
        style.configure("TCheckbutton", background=BG, foreground=TEXT,
                        font=("Segoe UI", 10))

    # ── Build entire UI ──
    def _build_ui(self):
        # ── HEADER ──
        hdr = ttk.Frame(self)
        hdr.pack(fill="x", padx=16, pady=(12, 4))

        ttk.Label(hdr, text="⚙  Ride Dispatch Simulator",
                  style="Header.TLabel").pack(side="left")

        self.clock_label = ttk.Label(hdr, text="Tick: 0", style="Sub.TLabel")
        self.clock_label.pack(side="right", padx=12)

        sep = tk.Frame(self, bg=ACCENT, height=2)
        sep.pack(fill="x", padx=16)

        # ── MAIN PANE ──
        main = ttk.Frame(self)
        main.pack(fill="both", expand=True, padx=12, pady=6)

        left = ttk.Frame(main)
        left.pack(side="left", fill="both", expand=True)

        right = ttk.Frame(main)
        right.pack(side="right", fill="both", padx=(8, 0))

        # ── LEFT: MAP ──
        map_frame = ttk.Frame(left)
        map_frame.pack(fill="both", expand=True, pady=(0, 6))

        map_title = ttk.Frame(map_frame)
        map_title.pack(fill="x")
        ttk.Label(map_title, text="🗺  City Map", font=("Segoe UI", 11, "bold"),
                  foreground=CYAN, background=BG).pack(side="left")

        self.canvas = tk.Canvas(map_frame, width=MAP_W, height=MAP_H,
                                bg="#0d1b2a", highlightthickness=1,
                                highlightbackground=BG_CARD)
        self.canvas.pack(fill="both", expand=True, pady=(4, 0))
        self._draw_grid()

        # ── LEFT: GANTT ──
        gantt_frame = ttk.Frame(left)
        gantt_frame.pack(fill="x", pady=(0, 2))

        ttk.Label(gantt_frame, text="📊  Gantt Chart", font=("Segoe UI", 11, "bold"),
                  foreground=CYAN, background=BG).pack(anchor="w")

        self.gantt = tk.Canvas(gantt_frame, width=GANTT_W, height=GANTT_H,
                               bg="#0d1b2a", highlightthickness=1,
                               highlightbackground=BG_CARD)
        self.gantt.pack(fill="x", expand=True, pady=(4, 0))

        # ── RIGHT: TABLE ──
        tbl_frame = ttk.Frame(right)
        tbl_frame.pack(fill="both", expand=True, pady=(0, 6))

        ttk.Label(tbl_frame, text="📋  Rider Table", font=("Segoe UI", 11, "bold"),
                  foreground=CYAN, background=BG).pack(anchor="w")

        cols = ("ID", "State", "Prio", "Wait", "Driver", "Dist", "Rem")
        self.tree = ttk.Treeview(tbl_frame, columns=cols, show="headings", height=10)
        widths = {"ID": 45, "State": 75, "Prio": 45, "Wait": 45,
                  "Driver": 55, "Dist": 50, "Rem": 40}
        for c in cols:
            self.tree.heading(c, text=c)
            self.tree.column(c, width=widths.get(c, 55), anchor="center", minwidth=35)
        self.tree.pack(fill="both", expand=True, pady=(4, 0))

        # ── RIGHT: STATS ──
        stats_frame = ttk.Frame(right, style="Card.TFrame")
        stats_frame.pack(fill="x", pady=(0, 6), ipady=8)

        ttk.Label(stats_frame, text="📈  Statistics", font=("Segoe UI", 11, "bold"),
                  foreground=CYAN, background=BG_CARD).pack(anchor="w", padx=8, pady=(4, 2))

        sg = ttk.Frame(stats_frame, style="Card.TFrame")
        sg.pack(fill="x", padx=8)

        self.stat_labels = {}
        stat_items = [
            ("Avg Wait", "avg_wait"), ("Avg Turnaround", "avg_turnaround"),
            ("Throughput", "throughput"), ("Utilization %", "utilization"),
            ("Starvation", "starvation"), ("Completed", "completed"),
            ("In Queue", "in_queue"), ("Running", "running"),
        ]
        for i, (title, key) in enumerate(stat_items):
            r, c = divmod(i, 4)
            cell = ttk.Frame(sg, style="Card.TFrame")
            cell.grid(row=r, column=c, padx=6, pady=3, sticky="nsew")
            sg.columnconfigure(c, weight=1)
            ttk.Label(cell, text=title, style="StatTitle.TLabel").pack()
            lbl = ttk.Label(cell, text="0", style="Stat.TLabel")
            lbl.pack()
            self.stat_labels[key] = lbl

        # ── RIGHT: EVENT LOG ──
        log_frame = ttk.Frame(right)
        log_frame.pack(fill="both", expand=True)

        ttk.Label(log_frame, text="📝  Event Log", font=("Segoe UI", 11, "bold"),
                  foreground=CYAN, background=BG).pack(anchor="w")

        self.log_text = tk.Text(log_frame, height=6, bg="#0d1b2a", fg=TEXT_DIM,
                                font=("Consolas", 9), wrap="word",
                                state="disabled", relief="flat",
                                insertbackground=TEXT, selectbackground=ACCENT2)
        log_scroll = ttk.Scrollbar(log_frame, command=self.log_text.yview)
        self.log_text.configure(yscrollcommand=log_scroll.set)
        log_scroll.pack(side="right", fill="y")
        self.log_text.pack(fill="both", expand=True, pady=(4, 0))

        # ── BOTTOM: CONTROLS ──
        ctrl_bar = ttk.Frame(self)
        ctrl_bar.pack(fill="x", padx=16, pady=(4, 12))

        sep2 = tk.Frame(self, bg=ACCENT, height=2)
        sep2.pack(fill="x", padx=16, before=ctrl_bar)

        # Row 1: buttons
        row1 = ttk.Frame(ctrl_bar)
        row1.pack(fill="x", pady=(6, 2))

        self.btn_add = ttk.Button(row1, text="➕ Add Rider",
                                  command=self._add_rider, style="Accent.TButton")
        self.btn_add.pack(side="left", padx=3)
        ToolTip(self.btn_add, "Spawn a new rider at a random location")

        self.btn_start = ttk.Button(row1, text="▶  Start",
                                    command=self._toggle_sim)
        self.btn_start.pack(side="left", padx=3)
        ToolTip(self.btn_start, "Start / Pause the simulation")

        self.btn_step = ttk.Button(row1, text="⏭  Step",
                                   command=self._step)
        self.btn_step.pack(side="left", padx=3)
        ToolTip(self.btn_step, "Advance exactly one tick")

        self.btn_reset = ttk.Button(row1, text="🔄 Reset",
                                    command=self._reset)
        self.btn_reset.pack(side="left", padx=3)
        ToolTip(self.btn_reset, "Reset entire simulation")

        # Scheduler
        ttk.Label(row1, text="  Scheduler:", foreground=TEXT_DIM).pack(side="left", padx=(16, 4))
        self.sched_var = tk.StringVar(value="FCFS")
        sched_cb = ttk.Combobox(row1, textvariable=self.sched_var,
                                values=["FCFS", "Priority", "SJF", "Round Robin"],
                                state="readonly", width=13)
        sched_cb.pack(side="left", padx=3)
        sched_cb.bind("<<ComboboxSelected>>", self._change_sched)
        ToolTip(sched_cb, "Select scheduling algorithm")

        self.sched_badge = ttk.Label(row1, text=" FCFS ",
                                     background=ALGO_COLORS["FCFS"],
                                     foreground="white",
                                     font=("Consolas", 10, "bold"))
        self.sched_badge.pack(side="left", padx=6)

        # Auto-spawn
        self.auto_var = tk.BooleanVar(value=False)
        auto_cb = ttk.Checkbutton(row1, text="Auto-Spawn", variable=self.auto_var,
                                  command=self._toggle_auto)
        auto_cb.pack(side="left", padx=(16, 3))
        ToolTip(auto_cb, "Auto-add a rider every 3 ticks")

        # Speed
        ttk.Label(row1, text="  Speed:", foreground=TEXT_DIM).pack(side="left", padx=(16, 4))
        self.speed_var = tk.IntVar(value=700)
        speed_scale = ttk.Scale(row1, from_=100, to=2000, variable=self.speed_var,
                                orient="horizontal", length=120,
                                command=self._change_speed)
        speed_scale.pack(side="left", padx=3)
        self.speed_lbl = ttk.Label(row1, text="700ms", foreground=TEXT_DIM)
        self.speed_lbl.pack(side="left")
        ToolTip(speed_scale, "Simulation speed (ms per tick)")

        # ── Legend ──
        legend = ttk.Frame(ctrl_bar)
        legend.pack(fill="x", pady=(4, 0))
        items = [("● Waiting", RED), ("● Running", GREEN),
                 ("● Preempted", PURPLE), ("● Done", GRAY),
                 ("◆ Driver Free", BLUE), ("◆ Driver Busy", AMBER)]
        for txt, color in items:
            ttk.Label(legend, text=txt, foreground=color,
                      font=("Segoe UI", 9)).pack(side="left", padx=8)

    # ── Draw grid on canvas ──
    def _draw_grid(self):
        for i in range(0, MAX_COORD + 1, 10):
            x = self._mx(i)
            y = self._my(i)
            self.canvas.create_line(x, 0, x, MAP_H, fill="#1a2a3a", width=1)
            self.canvas.create_line(0, y, MAP_W, y, fill="#1a2a3a", width=1)

    def _mx(self, lx):
        return int(lx / MAX_COORD * (MAP_W - 20)) + 10

    def _my(self, ly):
        return int(ly / MAX_COORD * (MAP_H - 20)) + 10

    # ════════════════════════════════════════════════════════
    #  CALLBACKS
    # ════════════════════════════════════════════════════════
    def _add_rider(self):
        self.system.add_rider()
        self._refresh()

    def _toggle_sim(self):
        self.sim_running = not self.sim_running
        self.btn_start.config(text="⏸ Pause" if self.sim_running else "▶  Start")
        if self.sim_running:
            self._run_loop()

    def _step(self):
        if not self.sim_running:
            self.system.scheduler = self.sched_var.get()
            self.system.tick()
            self._refresh()

    def _reset(self):
        self.sim_running = False
        if self._after_id:
            self.after_cancel(self._after_id)
            self._after_id = None
        self.system.reset()
        self.btn_start.config(text="▶  Start")
        self._refresh()

    def _change_sched(self, event=None):
        algo = self.sched_var.get()
        self.system.scheduler = algo
        color = ALGO_COLORS.get(algo, BLUE)
        self.sched_badge.config(text=f" {algo} ", background=color)
        self.system._log(f"Scheduler changed → {algo}")
        self._refresh()

    def _toggle_auto(self):
        self.system.auto_spawn = self.auto_var.get()

    def _change_speed(self, val=None):
        self.speed = int(float(self.speed_var.get()))
        self.speed_lbl.config(text=f"{self.speed}ms")

    # ════════════════════════════════════════════════════════
    #  SIMULATION LOOP
    # ════════════════════════════════════════════════════════
    def _run_loop(self):
        if not self.sim_running:
            return
        self.system.scheduler = self.sched_var.get()
        self.system.tick()
        self._refresh()
        self._after_id = self.after(self.speed, self._run_loop)

    # ════════════════════════════════════════════════════════
    #  REFRESH ALL VIEWS
    # ════════════════════════════════════════════════════════
    def _refresh(self):
        self._refresh_clock()
        self._refresh_table()
        self._refresh_map()
        self._refresh_stats()
        self._refresh_gantt()
        self._refresh_log()

    def _refresh_clock(self):
        self.clock_label.config(text=f"Tick: {self.system.tick_count}   |   "
                                     f"Riders: {len(self.system.riders)}   |   "
                                     f"Algo: {self.system.scheduler}")

    def _refresh_table(self):
        for row in self.tree.get_children():
            self.tree.delete(row)
        # Show running + queue + preempted first, then completed (last 10)
        active = [r for r in self.system.riders if r.state != "done"]
        done = list(reversed(self.system.completed[-10:]))
        for r in active + done:
            drv = f"D{r.assigned_driver}" if r.assigned_driver else "—"
            rem = r.remaining if r.state == "running" else "—"
            tag = r.state
            self.tree.insert("", "end",
                             values=(f"R{r.rid}", r.state.capitalize(),
                                     r.priority, r.wait, drv,
                                     r.ride_distance, rem),
                             tags=(tag,))
        # Color rows
        for state, color in STATE_COLORS.items():
            self.tree.tag_configure(state, foreground=color)

    def _refresh_map(self):
        self.canvas.delete("obj")

        # Draw connection lines for active rides
        for r, d, _ in self.system.running:
            x1, y1 = self._mx(d.x), self._my(d.y)
            x2, y2 = self._mx(r.x), self._my(r.y)
            self.canvas.create_line(x1, y1, x2, y2, fill=GREEN,
                                    width=1, dash=(4, 4), tags="obj")

        # Draw riders
        for r in self.system.riders:
            if r.state == "done":
                continue
            rx, ry = self._mx(r.x), self._my(r.y)
            color = STATE_COLORS.get(r.state, RED)
            self.canvas.create_oval(rx - 6, ry - 6, rx + 6, ry + 6,
                                    fill=color, outline="white", width=1, tags="obj")
            self.canvas.create_text(rx, ry - 12, text=f"R{r.rid}",
                                    fill=TEXT, font=("Consolas", 8), tags="obj")
            # Destination marker
            if r.state in ("waiting", "running", "preempted"):
                dx, dy = self._mx(r.dest_x), self._my(r.dest_y)
                self.canvas.create_line(rx, ry, dx, dy,
                                        fill=color, width=1, dash=(2, 3),
                                        stipple="gray25", tags="obj")
                self.canvas.create_rectangle(dx - 3, dy - 3, dx + 3, dy + 3,
                                             fill=color, outline="", tags="obj")

        # Draw drivers
        for d in self.system.drivers:
            dx, dy = self._mx(d.x), self._my(d.y)
            color = BLUE if d.free else AMBER
            # Diamond shape
            pts = [dx, dy - 9, dx + 9, dy, dx, dy + 9, dx - 9, dy]
            self.canvas.create_polygon(pts, fill=color, outline="white",
                                        width=1, tags="obj")
            self.canvas.create_text(dx, dy - 15, text=f"D{d.did}",
                                    fill=color, font=("Consolas", 8, "bold"), tags="obj")

    def _refresh_stats(self):
        s = self.system.stats()
        for key, lbl in self.stat_labels.items():
            val = s.get(key, 0)
            lbl.config(text=str(val))
            # Color starvation red if > 0
            if key == "starvation" and val > 0:
                lbl.config(foreground=RED)
            elif key == "starvation":
                lbl.config(foreground=CYAN)

    def _refresh_gantt(self):
        self.gantt.delete("all")
        riders = self.system.riders
        if not riders:
            self.gantt.create_text(GANTT_W // 2, GANTT_H // 2,
                                   text="No riders yet", fill=TEXT_DIM,
                                   font=("Segoe UI", 10))
            return

        max_tick = max(self.system.tick_count, 1)
        # Show at most 15 riders
        display_riders = riders[-15:]
        bar_h = max(8, min(18, (GANTT_H - 30) // max(len(display_riders), 1)))
        left_margin = 45
        right_margin = 10
        chart_w = GANTT_W - left_margin - right_margin
        top_margin = 20

        # Time axis
        self.gantt.create_line(left_margin, top_margin - 4,
                               left_margin + chart_w, top_margin - 4,
                               fill=TEXT_DIM, width=1)
        step = max(1, max_tick // 10)
        for t in range(0, max_tick + 1, step):
            x = left_margin + int(t / max_tick * chart_w)
            self.gantt.create_text(x, 8, text=str(t), fill=TEXT_DIM,
                                   font=("Consolas", 7))
            self.gantt.create_line(x, top_margin - 6, x, top_margin - 2,
                                   fill=TEXT_DIM)

        for i, r in enumerate(display_riders):
            y = top_margin + i * (bar_h + 2)
            # Label
            self.gantt.create_text(5, y + bar_h // 2, text=f"R{r.rid}",
                                   fill=TEXT_DIM, font=("Consolas", 7), anchor="w")

            # Waiting bar (red)
            arr = r.arrival_tick
            start = r.start_tick if r.start_tick else self.system.tick_count
            x1 = left_margin + int(arr / max_tick * chart_w)
            x2 = left_margin + int(start / max_tick * chart_w)
            if x2 > x1:
                self.gantt.create_rectangle(x1, y, x2, y + bar_h,
                                            fill=RED, outline="", tags="gantt_bar")

            # Running bar (green)
            if r.start_tick is not None:
                end = r.end_tick if r.end_tick else self.system.tick_count
                x1 = left_margin + int(r.start_tick / max_tick * chart_w)
                x2 = left_margin + int(end / max_tick * chart_w)
                if x2 > x1:
                    self.gantt.create_rectangle(x1, y, x2, y + bar_h,
                                                fill=GREEN, outline="", tags="gantt_bar")

    def _refresh_log(self):
        self.log_text.config(state="normal")
        self.log_text.delete("1.0", "end")
        # Show last 50 entries
        for entry in self.system.log[-50:]:
            self.log_text.insert("end", entry + "\n")
        self.log_text.see("end")
        self.log_text.config(state="disabled")


# ═══════════════════════════════════════════════════════════════
#  MAIN
# ═══════════════════════════════════════════════════════════════
if __name__ == "__main__":
    app = App()
    app.mainloop()
