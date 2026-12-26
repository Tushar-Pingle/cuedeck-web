/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#07090D',
        chassis: '#0E1218',
        elevated: '#131923',
        cyan: {
          deck: '#22D3EE',
        },
        amber: {
          deck: '#F59E0B',
        },
        stem: {
          vocals: '#38BDF8',
          melody: '#F59E0B',
          bass: '#F43F5E',
          drums: '#10B981',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
