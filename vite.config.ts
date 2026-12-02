import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon-32.png',
        'apple-touch-icon-180.png',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'icons.svg',
      ],
      manifest: {
        name: 'Toloba NA — Member',
        short_name: 'Toloba NA',
        description: 'Announcements, surveys, and hub for Toloba NA members.',
        theme_color: '#F4F6F5',
        background_color: '#F4F6F5',
        display: 'standalone',
        orientation: 'portrait-primary',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      includeManifestIcons: false,
      workbox: {
        // Notifications only. Pages load from the network; push-sw.js shows an
        // offline page when that navigation cannot connect.
        globPatterns: [],
        navigateFallback: undefined,
        // Workbox needs one runtime route so the worker can build. Navigations
        // are handled in push-sw.js, which can show the offline page.
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === "font",
            handler: "NetworkOnly",
          },
        ],
        importScripts: ['push-sw.js?v=3'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
      devOptions: {
        enabled: true,
        type: 'classic',
      },
    }),
  ],
})
