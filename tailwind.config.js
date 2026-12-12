/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#4CAF4F',
          hover: '#388E3C',
          dark: '#2E7D32',
          tint: '#E8F5E9',
          soft: '#A5D6A7',
        },
        surface: '#F5F7FA',
        charcoal: '#4D4D4D',
        neutralgray: '#717171',
        footerdark: '#263238',
      },
    },
  },
  plugins: [],
};
