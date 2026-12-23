import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue2';
import autoprefixer from 'autoprefixer';
import lost from 'lost';

export default defineConfig({
  // Relative paths, so the build works in any folder.
  base: './',
  // Images are plain files in public/, relative to index.html.
  plugins: [vue({ template: { transformAssetUrls: false } })],
  resolve: {
    // app.js uses the templates inside index.html.
    alias: { vue: 'vue/dist/vue.esm.js' }
  },
  css: {
    postcss: { plugins: [lost(), autoprefixer()] },
    preprocessorOptions: { scss: { quietDeps: true, logger: { warn() {}, debug() {} } } }
  },
  build: { outDir: 'dist', chunkSizeWarningLimit: 800 }
});
