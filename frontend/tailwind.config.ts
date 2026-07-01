import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: {
          bg: "#EFE9FE",
          panel: "#FFFFFF",
          panelAlt: "#F5F1FF",
          border: "#DDD3FA",
        },
        text: {
          DEFAULT: "#221C35",
          muted: "#6E6584",
          faint: "#A79CC4",
        },
        teal: {
          DEFAULT: "#0EA99B",
          soft: "#CFF3EE",
        },
        lavender: {
          DEFAULT: "#7C5CFC",
          soft: "#E4DBFF",
        },
        amber: {
          DEFAULT: "#D97706",
        },
        rose: {
          DEFAULT: "#E4577B",
        },
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      backgroundImage: {
        "teal-lavender": "linear-gradient(90deg, #2DD9C4 0%, #B8A6FF 100%)",
      },
    },
  },
  plugins: [],
};
export default config;
