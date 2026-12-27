/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#050608',
        obsidian: '#0B0D10',
        chassis: '#12161D',
        elevated: '#171C25',
        ink: {
          primary: '#F5F7FA',
          secondary: '#98A4B3',
          muted: '#647082',
        },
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
        display: ['Archivo', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
