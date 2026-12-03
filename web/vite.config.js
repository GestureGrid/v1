import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The recognition backend (server.py) runs on port 5000. Proxying /predict
// keeps the browser on one origin, so no CORS setup or hard-coded host is needed.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/predict': 'http://127.0.0.1:5000',
    },
  },
})
