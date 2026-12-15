/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        desa: {
          primary: '#047857',
          accent: '#D97706',
          wa: '#16A34A',
        },
      },
    },
  },
  plugins: [],
};
