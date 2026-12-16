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
    host: true, // Permite acesso pela rede local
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
            // Injeta Origin para segurança (apenas requisições do próprio site)
            proxyReq.setHeader('Origin', req.headers.origin || 'http://localhost:3232');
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
