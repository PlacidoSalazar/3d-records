import { defineConfig } from 'astro/config';

export default defineConfig({
  // three.js pesa más que el aviso por defecto de Vite.
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
