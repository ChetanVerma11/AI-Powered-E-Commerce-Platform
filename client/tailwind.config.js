/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        canvas: '#FFFFFF',
        surface: {
          DEFAULT: '#F6F6F3',
          alt: '#EFEEE9',
        },
        ink: {
          DEFAULT: '#141413',
          muted: '#57564F',
          subtle: '#8A8982',
        },
        line: {
          DEFAULT: '#E5E4DE',
          strong: '#D0CFC7',
        },
        accent: {
          DEFAULT: '#0F5C4D',
          hover: '#0B473B',
          soft: '#EBF3F0',
          border: '#C5DDD6',
        },
        danger: {
          DEFAULT: '#B42318',
          soft: '#FEF3F2',
        },
        warn: {
          DEFAULT: '#B54708',
          soft: '#FFFAEB',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20, 20, 19, 0.04), 0 4px 16px rgba(20, 20, 19, 0.05)',
        card: '0 1px 3px rgba(20, 20, 19, 0.04)',
        pop: '0 12px 36px rgba(20, 20, 19, 0.12)',
      },
      borderRadius: {
        xl: '14px',
        '2xl': '18px',
      },
    },
  },
  plugins: [],
};
