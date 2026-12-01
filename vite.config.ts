import { defineConfig } from 'vite';

// base './' = działa pod dowolną ścieżką GitHub Pages (https://<user>.github.io/<repo>/)
export default defineConfig({
  base: './',
  build: { outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 }
});
