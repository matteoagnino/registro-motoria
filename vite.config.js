import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'script',
      includeAssets: ['icon-v2.svg', 'apple-touch-icon-v2.png'],
      manifest: {
        name: 'Registro Motoria',
        short_name: 'Registro',
        description: 'Gestionale di Educazione motoria — dati solo sul dispositivo',
        lang: 'it',
        // identità fissa dell'app installata (uguale a quella di prima): cambia solo l'icona
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f5f5f7',
        theme_color: '#f5f5f7',
        icons: [
          { src: 'icon-192-v2.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512-v2.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512-v2.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon-v2.svg', sizes: 'any', type: 'image/svg+xml' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,json,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: 'index.html'
      }
    })
  ]
});
