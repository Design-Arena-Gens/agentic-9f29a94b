import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f3f6ff",
          100: "#dbe5ff",
          200: "#b3c8ff",
          300: "#87a8ff",
          400: "#5b88ff",
          500: "#336dff",
          600: "#2153db",
          700: "#173da8",
          800: "#102a75",
          900: "#081740"
        }
      }
    }
  },
  plugins: []
};

export default config;
