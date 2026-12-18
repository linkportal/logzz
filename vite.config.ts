import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3232,
    host: '0.0.0.0',
    strictPort: false,
    proxy: {
      '/deploy-api': {
        target: 'http://127.0.0.1:3233',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/deploy-api/, ''),
      },
      '/backup-api': {
        target: 'http://127.0.0.1:3234',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/backup-api/, ''),
      },
    },
  },
  build: {
    outDir: 'out',
    base: '/',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
