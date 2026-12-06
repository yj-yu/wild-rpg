import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: '_site',
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
  server: {
    port: 5173,
    host: true,
  },
});
