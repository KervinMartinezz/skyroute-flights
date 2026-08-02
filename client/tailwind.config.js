/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        mustard: {
          DEFAULT: '#E0A438',
          light: '#F0C674',
          dark: '#B9822A',
        },
        teal: {
          DEFAULT: '#1F6F6B',
          light: '#2E8F89',
          dark: '#154D4A',
        },
        cream: {
          DEFAULT: '#F5EEDC',
          dark: '#EAE0C4',
        },
        charcoal: {
          DEFAULT: '#2B2621',
          light: '#4A423A',
        },
        rust: {
          DEFAULT: '#C1502E',
          light: '#D97250',
        },
      },
      fontFamily: {
        display: ['"Oswald"', 'sans-serif'],
        body: ['"Work Sans"', 'sans-serif'],
      },
      backgroundImage: {
        grain: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
}
