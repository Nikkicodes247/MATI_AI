/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        indigo: {
          500: '#6366f1',
          600: '#4f46e5',
        },
        violet: {
          500: '#8b5cf6',
          600: '#7c3aed',
        },
        surface: {
          dark: 'rgba(20, 20, 45, 0.85)',
          card: 'rgba(30, 30, 60, 0.65)',
        },
        agri: {
          success: '#34d399',
          warning: '#fbbf24',
          danger: '#f87171',
          info: '#60a5fa',
          soil: '#84cc16',
          muted: '#94a3b8',
        },
      },
    },
  },
  plugins: [],
};
