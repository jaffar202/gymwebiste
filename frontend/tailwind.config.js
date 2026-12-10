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
          bg: "#050505",
          secondary: "#0B0B0B",
          card: "#121212",
          surface: "#191919",
          red: "#E5092F",
          brightRed: "#FF1744",
          text: "#FFFFFF",
          secondaryText: "#A1A1AA",
          muted: "#71717A",
          border: "#27272A",
        }
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'red-glow': '0 0 25px -5px rgba(229, 9, 47, 0.35)',
        'red-glow-lg': '0 0 40px -5px rgba(229, 9, 47, 0.5)',
      }
    },
  },
  plugins: [],
}

