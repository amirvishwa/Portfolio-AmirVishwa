import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    dedupe: ['three'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) {
            return 'three-core';
          }
          if (id.includes('node_modules/@react-three/')) {
            return 'r3f-vendor';
          }
          if (id.includes('node_modules/gsap/') || id.includes('node_modules/lenis/')) {
            return 'motion-vendor';
          }
        },
      },
    },
  },
  server: {
    port: 3000,
    open: false,
  },
});
