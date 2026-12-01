import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_TARGET = process.env.VITE_DEV_API ?? 'http://127.0.0.1:8787';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': API_TARGET,
      '/media': API_TARGET,
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
