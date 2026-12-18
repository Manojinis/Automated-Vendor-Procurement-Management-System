import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/Automated-Vendor-Procurement-Management-System/' : '/',
  server: { proxy: { '/api': 'http://127.0.0.1:5188' } },
  plugins: [react()],
})
