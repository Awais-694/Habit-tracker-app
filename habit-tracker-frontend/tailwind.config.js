/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // Yeh line src ke andar saari TypeScript aur React files ko track karegi
  ],
  theme: {
    extend: {
      colors: {
        // Aapke share kiye huve premium mockup design ke exact colors
        brand: {
          bg: '#F7F4EE',      // Soft cream background color (Screen 1, 2, 3)
          dark: '#2C2A29',    // Text aur primary heading ka charcoal color
          orange: '#ECA843',  // Primary yellow/orange button aur 75% bar color
          orangeLight: '#FDF9F2', // Cards ke andar soft orange highlight
          card: '#FFFFFF',    // Pure white components layout cards
        }
      }
    },
  },
  plugins: [],
}
