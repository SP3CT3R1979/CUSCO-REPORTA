import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Esto permite usar process.env.API_KEY en el código frontend de manera segura para demos
    'process.env': process.env
  },
  server: {
    port: 3000,
    open: true,
    // Configuración para manejar import maps
    headers: {
      "Cross-Origin-Embedder-Policy": "unsafe-none",
      "Cross-Origin-Opener-Policy": "same-origin",
    }
  },
  build: {
    rollupOptions: {
      external: [
        // Externas para import maps
      ]
    }
  }
})