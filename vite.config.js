// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })
// vite.config.js

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // ganti vue() jika pakai Vue

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      // Tambahkan domain ngrok kamu di sini
      'cranky-annemarie-ditzily.ngrok-free.dev',
      // Atau pakai wildcard untuk semua subdomain ngrok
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