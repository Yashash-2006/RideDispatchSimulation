/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0b0f1a",
        panel: "#151b2d",
        card: "#1e293b",
        accent: "#e94560",
        accent2: "#533483",
        rider_waiting: "#ff5252",
        rider_running: "#00e676",
        rider_preempted: "#b388ff",
        rider_done: "#546e7a",
        driver_free: "#448aff",
        driver_busy: "#ffab00",
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
}
