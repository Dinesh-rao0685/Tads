/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // 👈 यह लाइन जोड़ना अनिवार्य है
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

