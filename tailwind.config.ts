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
          // Backgrounds — warm cream palette
          bg: "#FAF7F2",
          "bg-deep": "#F2EDE3",
          card: "#FFFFFF",
          "card-warm": "#FDF9F4",
          border: "#E8DFD0",
          "border-light": "#F0EAE0",
          muted: "#C4B09A",

          // Brand green — primary Henri's color
          green: "#2D5A27",
          "green-light": "#3D7A35",
          "green-dark": "#1E3E1A",
          "green-bg": "#EEF4ED",

          // Brand red — secondary accent
          red: "#B83232",
          "red-light": "#D04040",
          "red-dark": "#8C2020",
          "red-bg": "#FBF0F0",

          // Warm gold accent
          gold: "#C9971A",
          "gold-bg": "#FDF8EC",

          // Text colors
          text: "#1C1008",
          "text-secondary": "#5A4830",
          "text-muted": "#8A7260",
          cream: "#8A7260",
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
