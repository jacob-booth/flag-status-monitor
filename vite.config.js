import { defineConfig } from 'vite';

// Relative base so the build works from any path (GitHub Pages project
// site, custom domain, or a local file preview) without configuration.
export default defineConfig({
  root: '.',
  base: './',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    assetsDir: 'static',
    sourcemap: true,
    cssCodeSplit: true,
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: {
        main: './index.html'
      },
      output: {
        manualChunks(id) {
          if (id.includes('/components/HistoryView')) return 'history';
          if (
            id.includes('/components/SettingsModal') ||
            id.includes('/components/EtiquetteModal')
          ) {
            return 'modals';
          }
          if (id.includes('/utils/flagInfo')) return 'flag-info';
        }
      }
    }
  },
  server: {
    port: 3000,
    open: true
    // No proxy needed: `public/api/*.json` is served as-is by Vite's dev
    // server, the same way it's served once built. `server.py` remains
    // available separately for prototyping a dynamic backend.
  },
  preview: {
    port: 4173
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.js']
  }
});
