/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "Segoe UI", "sans-serif"],
      },
      colors: {
        challonge: {
          bg: "#161616",
          surface: "#262626",
          accent: "#ff8c42",
          muted: "#9ca3af",
        },
      },
    },
  },
  plugins: [],
};
