/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          300: "var(--accent-color)",
          400: "var(--accent-color)",
          500: "var(--accent-color)",
          600: "var(--accent-color)",
        },
      },
    },
  },
  plugins: [],
}