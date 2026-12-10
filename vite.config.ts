import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  envDir: false,
  envPrefix: 'PUBLIC_SHOWCASE_',
  build: {
    rollupOptions: {
      input: {
        showcase: fileURLToPath(new URL('./index.html', import.meta.url)),
        demo: fileURLToPath(new URL('./demo.html', import.meta.url)),
      },
      output: {
        manualChunks(id) {
          if (id.replaceAll('\\', '/').includes('/src/app/locales/')) return 'languages';
        },
      },
    },
  },
});
