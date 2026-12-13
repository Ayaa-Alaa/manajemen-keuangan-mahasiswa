import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Frontend di http://localhost:5173, backend Express di http://localhost:5000.
// Proxy /api membuat frontend tidak perlu tahu alamat backend saat dev.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Manajemen Keuangan Mahasiswa',
        short_name: 'KeuanganKu',
        description: 'Budget & Expense Log untuk mahasiswa',
        theme_color: '#0f766e',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icon-192.svg', sizes: '192x192', type: 'image/svg+xml' },
          { src: '/icon-512.svg', sizes: '512x512', type: 'image/svg+xml' }
        ]
      }
    })
  ],
  server: {
    port: 5173,
    host: true,
    proxy: { '/api': 'http://localhost:5000' }
  }
})
