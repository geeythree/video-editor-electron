/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'macos-bg': '#1e1e1e',
        'macos-surface': 'rgba(30, 30, 30, 0.7)',
        'macos-accent': '#0a84ff',
        'macos-yellow': '#ffd60a',
        'macos-text': '#ffffff',
        'macos-text-secondary': '#a0a0a0',
      },
      backdropBlur: {
        'macos': '20px',
      },
      borderRadius: {
        'macos': '12px',
      }
    },
  },
  plugins: [],
}
