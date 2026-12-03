import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

const ANSI_RESET = '\x1b[0m';
const ANSI_RED = '\x1b[31m';

// Státuszkód alapján ANSI szín kiválasztása a terminál naplóhoz
function getStatusColor(statusCode) {
  if (statusCode >= 200 && statusCode < 300) return '\x1b[32m';
  if (statusCode >= 300 && statusCode < 400) return '\x1b[36m';
  if (statusCode >= 400 && statusCode < 500) return '\x1b[33m';
  return ANSI_RED;
}

// Vite konfiguráció a backend API proxy-val
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget = env.VITE_PROXY_TARGET || 'http://localhost:3021';

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src')
      }
    },
    server: {
      port: 5173,
      host: '0.0.0.0',
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          // API kérések naplózása a frontend terminálban
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq, req) => {
              req._startTime = Date.now();
            });

            proxy.on('proxyRes', (proxyRes, req) => {
              const duration = req._startTime ? Date.now() - req._startTime : 0;
              const time = new Date().toLocaleTimeString();
              const url = req.originalUrl || req.url;
              const status = proxyRes.statusCode;
              const color = getStatusColor(status);
              console.log(`[${time}] ${req.method} ${url} -> ${color}${status}${ANSI_RESET} (${duration} ms)`);
            });

            proxy.on('error', (err, req) => {
              const time = new Date().toLocaleTimeString();
              const url = req.originalUrl || req.url;
              const code = err.code || err.errors?.[0]?.code || 'ISMERETLEN';
              console.log(`[${time}] ${req.method} ${url} -> ${ANSI_RED}NEM ELERHETO A BACKEND (${code})${ANSI_RESET}`);
            });
          }
        }
      }
    }
  };
});
