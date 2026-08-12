/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: 'rgb(var(--color-ivory) / <alpha-value>)',
        paper: 'rgb(var(--color-paper) / <alpha-value>)',
        mist: 'rgb(var(--color-mist) / <alpha-value>)',
        loop: 'rgb(var(--color-loop) / <alpha-value>)',
        stone: 'rgb(var(--color-stone) / <alpha-value>)',
        sand: 'rgb(var(--color-sand) / <alpha-value>)',
        charcoal: 'rgb(var(--color-charcoal) / <alpha-value>)',
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        line: 'rgb(var(--color-line) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Iowan Old Style"', '"Palatino Linotype"', 'Georgia', 'serif'],
        sans: ['"Avenir Next"', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 22px 44px -28px rgb(var(--color-ink) / 0.16)',
        card: '0 18px 34px -26px rgb(var(--color-ink) / 0.14)',
      },
      backgroundImage: {
        grain:
          'radial-gradient(circle at 1px 1px, rgb(var(--color-ink) / 0.04) 1px, transparent 0)',
      },
    },
  },
  plugins: [],
};
