import { defineConfig } from 'vite';

// Configuracion de Vite.
// base: './' para que las rutas funcionen dentro de la app de Android
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    // p5.js ocupa mucho y salia un aviso, subo el limite
    chunkSizeWarningLimit: 1500,
  },
});
