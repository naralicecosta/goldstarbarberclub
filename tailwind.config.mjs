/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,ts}'],
  theme: {
    extend: {
      colors: {
        // design tokens do site
        'gold': '#C4A44A',
        'gold-dark': '#D4A528',
        'gold-text': '#8A6A14',
        'dark': '#111111',
        'dark-2': '#1C1C1C',
        'dark-3': '#0A0A0A',
        'cream': '#F5F0E6',
        'cream-2': '#E8E0D0',
        'paper': '#FBF8F0',
      },
      fontFamily: {
        display: ['Panchang', 'sans-serif'],
        body: ['Satoshi', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
