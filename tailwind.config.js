/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'lottery-red': '#D43030',
        'lottery-gold': '#FAD02C',
      },
    },
  },
  plugins: [],
}