import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    allowedHosts: [
      'audible-aged-alabaster.ngrok-free.dev'
    ],
    proxy: {
      // Forward API calls to the Express server during development
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Uploaded media is served statically by the API, outside of /api
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
