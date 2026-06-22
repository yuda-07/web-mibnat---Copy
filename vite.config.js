import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,

    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false
      }
    },

    allowedHosts: [
      'localhost',
      '127.0.0.1',
      'cranky-annemarie-ditzily.ngrok-free.dev',
      '.ngrok-free.app',
      '.ngrok-free.dev',
      '.ngrok.io',
    ],

    cors: true,

    hmr: {
      clientPort: 443,
      protocol: 'wss'
    }
  }
})  