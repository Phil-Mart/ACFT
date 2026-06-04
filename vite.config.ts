import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  base: '/ACFT/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Auto-update the cached app when a new build is deployed.
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'ACFT Performance Tracker',
        short_name: 'ACFT Tracker',
        description:
          'Track push-ups, plank, two-mile run, and deadlift toward your ACFT goals.',
        start_url: '/ACFT/',
        display: 'standalone',
        background_color: '#0b0f14',
        theme_color: '#0b0f14',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        // Precache the full app shell so it runs fully offline after first load.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // SPA fallback: serve index.html for any navigation while offline.
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
      },
      devOptions: {
        // Allow testing the service worker in `npm run dev`.
        enabled: true,
      },
    }),
  ],
})
