/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F5',
        charcoal: '#1C1C1C',
        gold: '#C9A96E',
        'gold-light': '#E8D5B5',
        'gold-pale': '#F5EFE3',
        muted: '#6B6B6B',
        'border-soft': '#E8E4DE',
        'warm-gray': '#F5F1EC',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest: '0.4em',
      },
    },
  },
  plugins: [],
}
