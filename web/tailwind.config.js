/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#08111C',
        'ink-2': '#0E1A28',
        'ink-3': '#122234',
        gold: '#C9A227',
        'gold-soft': '#E4C765',
        bone: '#F4F1EA',
        slate: '#8A97A8',
        'signal-green': '#2F9E6B',
        'signal-amber': '#D9822B',
        'signal-red': '#C0392B',
      },
      fontFamily: {
        display: ['Space Grotesk', 'Segoe UI', 'system-ui', 'sans-serif'],
        body: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        tamil: ['Noto Sans Tamil', 'Latha', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      borderRadius: {
        card: '14px',
        btn: '8px',
        field: '10px',
      },
    },
  },
  plugins: [],
};
