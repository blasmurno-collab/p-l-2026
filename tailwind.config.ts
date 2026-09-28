import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
      colors: {
        ink: {
          DEFAULT: "#080b14",
          700: "#11151f",
          600: "#1b2030",
          500: "#2b3142",
        },
        ember: {
          50: "#fff1ec", 100: "#ffded2", 200: "#ffbca5", 300: "#ff9474",
          400: "#ff6a3c", 500: "#ff4c24", 600: "#e63a14", 700: "#bd2d0e", 800: "#8f2410",
        },
        indigo: {
          50: "#eef0f9", 100: "#d8dcf0", 200: "#b1b8df", 300: "#7c84bf",
          400: "#4f578f", 500: "#313467", 600: "#282a54", 700: "#1d1f3f",
        },
        amber: { 50: "#fdf4e6", 300: "#f5b670", 500: "#d98326" },
        verde: { 100: "#d6ece0", 300: "#7fc7a3", 500: "#2f9e6b", 700: "#1d6644" },
        sky: { DEFAULT: "#c7deff" },
        card: "rgb(var(--card) / <alpha-value>)",
        secondary: "rgb(var(--secondary) / <alpha-value>)",
        n: {
          0: "#fff", 25: "#f8f9fb", 50: "#f1f3f7", 100: "#e6e9f0", 200: "#d4d9e4",
          300: "#b4bccd", 400: "#8b95ab", 500: "#636e85", 600: "#495266",
          700: "#353d4f", 800: "#20283a", 900: "#0f1626",
        },
      },
    },
  },
  plugins: [],
};
export default config;
