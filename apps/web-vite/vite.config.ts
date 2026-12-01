import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    // Bind-mounted sources in Docker on macOS do not emit fs events.
    watch: { usePolling: true },
  },
})
