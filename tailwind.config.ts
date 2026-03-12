import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1a2332",
        secondary: "#2a3a4f",
        accent: "#3b82f6",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulse_dot: {
          "0%, 80%, 100%": { transform: "scale(0)" },
          "40%": { transform: "scale(1)" },
        },
        "mic-pulse": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(239, 68, 68, 0.4)" },
          "50%": { boxShadow: "0 0 0 10px rgba(239, 68, 68, 0)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.3s ease-out",
        "pulse-dot-1": "pulse_dot 1.4s infinite ease-in-out both",
        "pulse-dot-2": "pulse_dot 1.4s infinite ease-in-out 0.16s both",
        "pulse-dot-3": "pulse_dot 1.4s infinite ease-in-out 0.32s both",
        "mic-pulse": "mic-pulse 1.5s infinite",
      },
    },
  },
  plugins: [],
};
export default config;
