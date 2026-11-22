/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0f2942',
          navyLight: '#1e3a5f',
          teal: '#0d9488',
          tealLight: '#14b8a6',
          bg: '#f8fafc',
          card: '#ffffff',
          slate: '#0f172a',
          accent: '#0284c7'
        }
      }
    },
  },
  plugins: [],
}

