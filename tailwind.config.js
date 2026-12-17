/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "sans-serif"],
        editorial: ["DM Serif Display", "Georgia", "serif"],
      },
      colors: {
        paper: "#f5f2e9",
        forest: "#203b32",
        olive: "#7d8060",
        ink: "#242923",
        clay: "#b86f54",
      },
    },
  },
  plugins: [],
};
