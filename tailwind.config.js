/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // v2 brand: indigo taken from the Asthi logo, warm gold accent
        brand: {
          50: '#F3F2FB',
          100: '#E6E4F6',
          200: '#CBC7EC',
          300: '#A7A0DC',
          400: '#8077C7',
          500: '#5F54B0',
          600: '#4A3F97',
          700: '#3A317B',
          800: '#2C2662',
          900: '#211C4C',
          950: '#151233',
        },
        gold: {
          100: '#FFF3D1',
          200: '#FFE6A3',
          300: '#FFD66B',
          400: '#FFC83D',
          500: '#F5B300',
          600: '#D69A00',
        },
        ink: {
          DEFAULT: '#17152E',
          700: '#2F2D48',
          600: '#4B4966',
          500: '#66647F',
          400: '#8D8BA4',
        },
        line: '#E6E4EF',
        surface: '#F7F6FB',
        // Legacy palette, still used by the admin dashboard and login
        primary: { DEFAULT: '#48297A', light: '#6B42B0', dark: '#2F1A52' },
        dark: { DEFAULT: '#111218', lighter: '#1a1b25', border: 'rgba(255, 255, 255, 0.05)' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      maxWidth: {
        prose: '42rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(23,21,46,0.04), 0 8px 24px -8px rgba(23,21,46,0.10)',
        lift: '0 2px 4px rgba(23,21,46,0.05), 0 18px 40px -12px rgba(23,21,46,0.18)',
        tile: '0 6px 16px -6px rgba(0,0,0,0.35)',
        glow: '0 0 20px rgba(72, 41, 122, 0.4)',
      },
    },
  },
  plugins: [],
}
