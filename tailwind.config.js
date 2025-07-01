/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'besm-purple': '#2d1e62',
        'besm-pink': '#e93a7d',
        'besm-light-pink': '#ff5b99',
        'besm-yellow': '#ffff00',
        'besm-red': '#ff0000',
        'besm-black': '#000000',
        'besm-light-text': '#ffffff',
        'besm-dark-text': '#333333',
        'besm-light-bg': '#f8f9fa',
        'besm-card-bg': '#ffffff',
        'besm-button-blue': '#007bff',
      },
      fontFamily: {
        'comic': ['"Comic Sans MS"', '"Comic Sans"', 'cursive'],
        'bangers': ['"Bangers"', 'cursive'],
        'permanent-marker': ['"Permanent Marker"', 'cursive'],
      },
      boxShadow: {
        'comic': '3px 3px 0 0 #000',
        'comic-sm': '2px 2px 0 0 #000',
        'comic-lg': '5px 5px 0 0 #000',
        'comic-button': '0 5px 0 0 #003366, 0 8px 15px rgba(0,0,0,0.3)',
        'comic-button-hover': '0 3px 0 0 #003366, 0 6px 10px rgba(0,0,0,0.3)',
      },
      borderWidth: {
        '3': '3px',
        '5': '5px',
      },
      keyframes: {
        'bounce-comic': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
    },
  },
  plugins: [],
};
