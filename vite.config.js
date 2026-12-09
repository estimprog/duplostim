import { defineConfig } from 'vite';

// Relative base keeps every generated asset URL portable across
// https://user.github.io/ and https://user.github.io/duplostim/.
export default defineConfig({
  base: './',
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
  },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
  },
});
