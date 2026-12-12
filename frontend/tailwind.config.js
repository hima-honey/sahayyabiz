/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#0D2E1F',
          900: '#14452F',
          800: '#1B5E3F',
          700: '#24754F',
          100: '#E6F0EA',
          50: '#F2F7F4',
        },
        cream: {
          50: '#FBF8F1',
          100: '#F7F1E5',
          200: '#EFE6D5',
          300: '#E3D5BC',
        },
        terracotta: {
          700: '#B8541A',
          600: '#D96B27',
          500: '#E07A3A',
          100: '#FCECE1',
          50: '#FEF5EE',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(20, 69, 47, 0.10)',
        soft: '0 4px 18px -4px rgba(20, 69, 47, 0.08)',
      },
    },
  },
  plugins: [],
}
