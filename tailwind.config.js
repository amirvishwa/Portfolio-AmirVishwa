/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0D0E12',
        secondary: '#111318',
        chalk: '#F1F1EF',
        accent: {
          DEFAULT: '#B9F45A',
          hover: '#ccf77f',
          glow: 'rgba(185, 244, 90, 0.22)',
        },
        electric: {
          DEFAULT: '#82A9F5',
          glow: 'rgba(130, 169, 245, 0.22)',
        },
        text: {
          DEFAULT: '#F1F1EF',
          muted: '#85858D',
        },
        border: '#292B31',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.4, 0, 0.1, 1)',
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
