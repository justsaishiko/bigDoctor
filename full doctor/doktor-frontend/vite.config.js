import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        configure: (proxy, _options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // Forces the proxy to pass along origin headers correctly
            proxyReq.setHeader('Origin', 'http://localhost:8080');
          });
        },
      }
    }
  }
})