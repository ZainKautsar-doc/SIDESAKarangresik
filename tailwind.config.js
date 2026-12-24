/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: {
          DEFAULT: '#F8F9FB',
          warm: '#EEF2F7',
          line: '#DCE3EC',
        },
        ink: {
          DEFAULT: '#131B26',
          muted: '#4B596B',
          subtle: '#718096',
        },
        forest: {
          50: '#EFF5FC',
          100: '#DCE8F7',
          200: '#B9D2EE',
          600: '#245FA6',
          700: '#1D4E89',
          800: '#153A66',
          900: '#0F2744',
        },
        ochre: {
          50: '#FCF7EE',
          100: '#F6E9CE',
          600: '#C2842D',
          700: '#9F6A1E',
        },
      },
    },
  },
  plugins: [],
};
