/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        forest: {
          50:  '#f0faf0',
          100: '#dcf2dc',
          200: '#b8e4b8',
          300: '#87cf87',
          400: '#52b352',
          500: '#2d8f2d',
          600: '#1e7021',
          700: '#185519',
          800: '#164416',
          900: '#0f2f10',
        },
        earth: {
          50:  '#faf7f0',
          100: '#f2ead8',
          200: '#e4d2ae',
          300: '#d4b47c',
          400: '#c4954e',
          500: '#a87838',
          600: '#8a602c',
          700: '#6e4c24',
          800: '#5a3d1e',
          900: '#3d2914',
        },
        stone: {
          50:  '#f8f7f4',
          100: '#eeece6',
          200: '#dbd8ce',
          300: '#c4bfb0',
          400: '#a89e8c',
          500: '#8a8070',
          600: '#6e655a',
          700: '#564f46',
          800: '#3f3a34',
          900: '#2a2722',
        },
      },
    },
  },
  plugins: [],
}
