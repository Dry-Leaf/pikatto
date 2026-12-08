import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'static',
    minify: true,
    // Add this if you want to bundle a specific file without index.html
    lib: {
      entry: './src/main.js',
      formats: ['es'],
      fileName: 'main'
    }
  },
  base: './',
});
