import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-jakarta)",
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "sans-serif",
        ],
        display: [
          "var(--font-jakarta)",
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "system-ui",
          "sans-serif",
        ],
        editorial: ["var(--font-oswald)", "system-ui", "sans-serif"],
        script: ["var(--font-caveat)", "cursive"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      colors: {
        cream: "#F8EDE4",
        blushCream: "#FDF3EC",
        vanilla: "#FAF6EE",
        ivory: "#F7F5F2",
        terracotta: "#E8754A",
        cobalt: "#2F6BFF",
        crimson: "#D92D20",
        emeraldCafe: "#0F766E",
        ink: "#0B0F17",
        coralPink: "#F47C98",
        blush: "#FCE6EC",
        butter: "#F8B84E",
        butterSoft: "#FDF0D1",
        peach: "#F9A97A",
        peachSoft: "#FDECE1",
        sageTeal: "#0F766E",
        sageSoft: "#DCF5EE",
        periwinkle: "#6CA2FF",
        periwinkleSoft: "#DCE8FF",
      },
      boxShadow: {
        glass:
          "0 24px 60px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
        "glass-pill": "0 8px 24px rgba(15, 23, 42, 0.08)",
        "dark-pill": "0 16px 36px rgba(11, 15, 23, 0.28)",
        card: "0 24px 60px -20px rgba(15, 23, 42, 0.16)",
        soft: "0 10px 30px -14px rgba(15, 23, 42, 0.08)",
        pill: "0 16px 36px -12px rgba(15, 23, 42, 0.22)",
      },
      keyframes: {
        pulseRing: {
          "0%": { transform: "scale(0.88)", opacity: "0.75" },
          "75%": { transform: "scale(1.65)", opacity: "0" },
          "100%": { transform: "scale(1.65)", opacity: "0" },
        },
        radarSweep: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "pulse-ring": "pulseRing 2.4s cubic-bezier(0.24, 0, 0.38, 1) infinite",
        "radar-sweep": "radarSweep 6s linear infinite",
        "float-slow": "floatSlow 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
