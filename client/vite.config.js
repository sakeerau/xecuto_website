import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    // Keep the Frappe asset output for the existing Frappe deployment.
    // Normal production builds (including Render) publish to client/dist.
    outDir: mode === 'frappe' ? '../xecuto_website/public/site' : 'dist',
    emptyOutDir: true,
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        entryFileNames: mode === 'frappe' ? 'assets/xecuto.js' : 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: (asset) => mode === 'frappe' && asset.name?.endsWith('.css')
          ? 'assets/xecuto.css'
          : 'assets/[name]-[hash][extname]'
      }
    }
  }
}))
