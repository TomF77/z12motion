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
        // Editor UI colors
        editor: {
          bg: "#0a0a0a",
          surface: "#141414",
          border: "#262626",
          hover: "#1f1f1f",
          active: "#2a2a2a",
        },
        // Accent colors
        accent: {
          primary: "#5FD3BC",    // Z12 Aurora
          secondary: "#FFD700",  // Z12 Solar
          tertiary: "#C0C0C0",   // Z12 Lunar
        },
        // Agent colors
        agent: {
          director: "#FF6B6B",   // Red - Director
          picasso: "#4ECDC4",    // Teal - Picasso
          dicaprio: "#FFE66D",   // Yellow - DiCaprio
        },
        // Track colors
        track: {
          video1: "#3B82F6",     // Blue - V1
          video2: "#8B5CF6",     // Purple - V2
          audio1: "#22C55E",     // Green - A1
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
