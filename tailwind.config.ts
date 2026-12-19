import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f7f4",
          100: "#dcece5",
          200: "#bbd9cc",
          300: "#8fbfae",
          400: "#5d9f8b",
          500: "#3c8270",
          600: "#2c6759",
          700: "#24534a",
          800: "#1f433c",
          900: "#1b3833",
          950: "#0d1f1c",
        },
        cream: "#faf8f4",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
