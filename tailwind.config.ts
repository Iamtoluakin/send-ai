import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0A0A0A",
        fog: "#F5F3EF",
        mint: "#15C984",
        pool: "#47B6FF",
        plum: "#8E5CF7",
        ember: "#FF8A3D",
      },
      boxShadow: {
        soft: "0 20px 60px rgba(10, 10, 10, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
