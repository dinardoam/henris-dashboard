import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        henris: {
          bg: "#1a1008",
          card: "#2a1f12",
          border: "#3d2e1a",
          muted: "#5a4530",
          accent: "#D4720B",
          "accent-light": "#F08030",
          "accent-dark": "#A85508",
          cream: "#D4B896",
          "cream-light": "#EDD8C0",
          gold: "#C9971A",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
