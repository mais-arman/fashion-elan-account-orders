import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist/mfe',
    emptyOutDir: false,
    target: 'es2022',
    sourcemap: true,
    cssCodeSplit: true,
    assetsInlineLimit: 0,

    lib: {
      entry: 'src/mfe.ts',
      formats: ['es'],
      fileName: () => 'elan-account.js',
      cssFileName: 'elan-account'
    },

    rollupOptions: {
      output: {
        entryFileNames: 'elan-account.js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const assetName = assetInfo.names?.[0] ?? '';

          if (assetName.endsWith('.css')) {
            return 'elan-account.css';
          }

          return 'assets/[name]-[hash][extname]';
        }
      }
    }
  }
});