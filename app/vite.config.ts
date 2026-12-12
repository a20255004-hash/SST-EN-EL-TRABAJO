import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// PREVIEW_BUILD=1: versión para vista previa en un enlace compartido (rutas relativas, sin service worker).
const preview = process.env.PREVIEW_BUILD === '1';

export default defineConfig({
  base: preview ? './' : '/',
  resolve: { alias: { '@': r('./src'), '@brand': r('../brand') } },
  server: { fs: { allow: ['..'] } },
  // La vista previa se publica como archivos sueltos: un solo paquete evita cargas adicionales.
  build: { rollupOptions: { output: { inlineDynamicImports: preview } } },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: preview,
      registerType: 'prompt',
      includeAssets: ['icons/apple-touch-icon.png', 'brand/marca.html'],
      manifest: {
        name: 'Buen Pie',
        short_name: 'Buen Pie',
        description: 'Orden de SST y RR. HH. para mypes peruanas (Ley 29783).',
        lang: 'es-PE',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#F6F5F1',
        theme_color: '#1F211B',
        icons: [
          { src: 'icons/pwa-icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/pwa-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: { navigateFallback: '/index.html', globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'], maximumFileSizeToCacheInBytes: 3_000_000 },
    }),
  ],
});
