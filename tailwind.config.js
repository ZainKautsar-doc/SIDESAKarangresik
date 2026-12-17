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
          DEFAULT: '#F7F5F0',
          warm: '#EFECE4',
          line: '#E4DFD3',
        },
        ink: {
          DEFAULT: '#181C19',
          muted: '#575E59',
          subtle: '#7B827D',
        },
        forest: {
          50: '#F1F6F3',
          100: '#DCE9E1',
          200: '#B9D3C4',
          600: '#1D5C40',
          700: '#14452F',
          800: '#0F3524',
          900: '#0A2519',
        },
        ochre: {
          50: '#FBF6EC',
          100: '#F5E8CE',
          600: '#B47B2B',
          700: '#94621E',
        },
      },
    },
  },
  plugins: [],
};
