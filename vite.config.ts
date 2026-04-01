import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      // Optional: Proxy API requests to avoid CORS issues in development
      // '/api': {
      //   target: 'http://localhost:8000',
      //   changeOrigin: true,
      // },
      // '/voice-api': {
      //   target: 'http://localhost:8001',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/voice-api/, ''),
      // },
    },
  },
})
