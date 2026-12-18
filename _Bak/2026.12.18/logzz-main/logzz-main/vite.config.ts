import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Lê o token de deploy se existir
const fs = require('fs');
let deployToken = '';
try {
  if (fs.existsSync('.deploy-token')) {
    deployToken = fs.readFileSync('.deploy-token', 'utf-8').trim();
  }
} catch (e) {}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3232,
    host: true, // Permite acesso pela rede local (ex: http://192.168.15.10:3232)
    strictPort: false,
    proxy: {
      // Proxy do deploy agent: navegador chama /deploy-api, Vite repassa para o agente local
      '/deploy-api': {
        target: 'http://127.0.0.1:3233',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/deploy-api/, ''),
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            if (deployToken) {
              proxyReq.setHeader('x-deploy-token', deployToken);
            }
            const origin = req.headers.origin || `http://${req.headers.host || 'localhost:3232'}`;
            proxyReq.setHeader('Origin', origin);
            proxyReq.setHeader('Host', req.headers.host || 'localhost:3232');
          });
        },
      },
      // Proxy do backup service: navegador chama /backup-api, Vite repassa para o agente local
      '/backup-api': {
        target: 'http://127.0.0.1:3234',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/backup-api/, ''),
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            if (deployToken) {
              proxyReq.setHeader('x-deploy-token', deployToken);
            }
            const origin = req.headers.origin || `http://${req.headers.host || 'localhost:3232'}`;
            proxyReq.setHeader('Origin', origin);
            proxyReq.setHeader('Host', req.headers.host || 'localhost:3232');
          });
        },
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
