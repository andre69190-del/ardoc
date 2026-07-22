import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
  ],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    // three.js ist als eigener Chunk isoliert und von Natur aus groß (~600 kB);
    // das Limit etwas anheben, damit die Warnung nur bei echten Ausreißern kommt.
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          motion: ['framer-motion'],
          charts: ['recharts'],
          pdf: ['jspdf'],
          db: ['dexie'],
          three: ['three'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    // Nur Unit-Tests in src ausführen. Die Playwright-E2E-Tests in e2e/ laufen
    // separat über `npx playwright test`, nicht über vitest.
    include: ['src/**/*.test.{js,jsx}'],
    exclude: ['e2e/**', 'node_modules/**', 'dist/**'],
  },
});
