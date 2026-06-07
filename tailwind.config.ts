import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        "frog-green": "#22c55e",
        "car-red": "#ef4444",
        "water-blue": "#3b82f6",
        "powerup-yellow": "#fbbf24",
      },
      fontFamily: {
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
