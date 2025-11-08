export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'neon-blue': '#00d4ff',
        'dark-bg': '#0a0e1a',
        'dark-card': '#141b2d',
        'dark-border': '#1f2937',
      },
      boxShadow: {
        'neon': '0 0 10px rgba(0, 212, 255, 0.5)',
        'neon-lg': '0 0 20px rgba(0, 212, 255, 0.6)',
      },
    },
  },
  plugins: [],
}
