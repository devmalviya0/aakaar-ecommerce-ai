/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#FAF8F3',
          dark: '#F2EEE4',
          border: '#E6E0D4',
        },
        sage: {
          DEFAULT: '#A3B18A',
          light: '#D8E0CC',
          dark: '#7F8F65',
        },
        forest: {
          DEFAULT: '#344E41',
          light: '#476857',
          dark: '#25382E',
        },
        blush: {
          DEFAULT: '#E8B4B8',
          light: '#F6E1E3',
          dark: '#D49197',
        },
        charcoal: {
          DEFAULT: '#292929',
          muted: '#63615C',
          soft: '#8D8A82',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(41, 41, 41, 0.05)',
        card: '0 4px 20px rgba(41, 41, 41, 0.04)',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
