import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#08111f",
        mist: "#eef2ff",
        ember: "#ff7b54",
        surge: "#7ee081",
        electric: "#66d9ff",
        warning: "#ffcf5c",
      },
      boxShadow: {
        glow: "0 24px 80px rgba(35, 104, 196, 0.24)",
      },
    },
  },
  plugins: [],
};

export default config;
