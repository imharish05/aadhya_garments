import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendUrl = env.VITE_SERVER_URL || 'http://127.0.0.1:5000'

  return {
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('recharts') || id.includes('d3-')) return 'charts';
            if (id.includes('framer-motion') || id.includes('lucide-react')) return 'ui-vendor';
            if (id.includes('write-excel-file')) return 'excel';
            return 'vendor';
          },
        },
      },
    },
    server: {
      port: 5174,
      host: true,
      hmr: {
        host: 'localhost',
        protocol: 'ws',
        port: 5174,
      },
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
          configure: (proxy, _options) => {
            proxy.on('error', (err, req, res) => {
              if (err.code === 'ECONNREFUSED') {
                if (!res.headersSent) {
                  res.writeHead(503, { 'Content-Type': 'application/json' });
                  res.end(JSON.stringify({ error: 'Backend server is not running or starting up' }));
                }
                return;
              }
              console.error('Vite Proxy Error:', err);
            });
          },
        },
        '/uploads': {
          target: backendUrl,
          changeOrigin: true,
          configure: (proxy, _options) => {
            proxy.on('error', (err, req, res) => {
              if (err.code === 'ECONNREFUSED') {
                if (!res.headersSent) {
                  res.writeHead(503, { 'Content-Type': 'text/plain' });
                  res.end('Backend server offline');
                }
                return;
              }
              console.error('Vite Proxy Error:', err);
            });
          },
        },
      },
    },
  }
})

