/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans Thai"', 'Figtree', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      colors: {
        cream: {
          50: '#FEFDF8',
          100: '#FAF8F0',
          200: '#F5EFE0',
          300: '#EDE4CD',
          400: '#DECFA9',
          500: '#C8B584',
          600: '#A89461',
          700: '#877443',
          800: '#695A34',
          900: '#4D4125',
        },
        warmamber: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
          950: '#451A03',
        },
        softgreen: {
          50: '#F2FAF5',
          100: '#E1F5E8',
          200: '#C2EBD0',
          300: '#94DBAB',
          400: '#5EC17E',
          500: '#34A258',
          600: '#268344',
          700: '#1F6838',
        }
      },
      boxShadow: {
        'warm-xs': '0 1px 2px rgba(60, 48, 20, 0.04)',
        'warm-sm': '0 1px 3px rgba(60, 48, 20, 0.05), 0 2px 6px rgba(60, 48, 20, 0.02)',
        'warm-md': '0 4px 12px rgba(60, 48, 20, 0.06), 0 1px 3px rgba(60, 48, 20, 0.04)',
        'warm-lg': '0 10px 25px -3px rgba(60, 48, 20, 0.08), 0 4px 6px -2px rgba(60, 48, 20, 0.03)',
      }
    }
  },
  plugins: []
};
