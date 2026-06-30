export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      fontFamily: {
        body: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui'],
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        glow: '0 30px 80px -24px rgba(15, 23, 42, 0.45)',
      },
      colors: {
        brand: {
          50: '#fff9ec',
          100: '#fff1c7',
          200: '#ffe189',
          300: '#ffd24d',
          400: '#f7b900',
          500: '#d99600',
          600: '#b47400',
          700: '#8a5600',
          800: '#633d00',
          900: '#3f2600',
        },
      },
    },
  },
  plugins: [],
}
