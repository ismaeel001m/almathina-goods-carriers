/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm alabaster canvas, porcelain cards, obsidian ink.
        ink: '#F8F7F4',
        'ink-2': '#FFFFFF',
        'ink-3': '#F1EFEA',
        'ink-hover': '#2A2F36',
        bone: '#16191D',
        slate: '#5C626A',
        gold: '#A67C52',
        'gold-soft': '#8A6540',
        stone: '#E6E3DC',
        'signal-green': '#2E5A4C',
        'signal-amber': '#9A5B16',
        'signal-red': '#B42318',
      },
      fontFamily: {
        display: ['Plus Jakarta Sans', 'Noto Sans Tamil', 'Segoe UI', 'system-ui', 'sans-serif'],
        body: ['Inter', 'Noto Sans Tamil', 'Segoe UI', 'system-ui', 'sans-serif'],
        tamil: ['Noto Sans Tamil', 'Latha', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'Consolas', 'monospace'],
      },
      borderRadius: {
        card: '8px',
        btn: '8px',
        field: '8px',
      },
    },
  },
  plugins: [],
};
