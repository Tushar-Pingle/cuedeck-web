/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#050608',
        booth: '#0A0C10',
        chassis: '#101319',
        elevated: '#161A22',
        ink: {
          primary: '#F5F7FA',
          secondary: '#9CA3AF',
          muted: '#6B7280',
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
