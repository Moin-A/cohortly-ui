import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The Rails API (cohortly repo) runs on port 3000 in development. Proxying it
// here keeps the app and the API on one origin, as in production
// (www.cohortly.co.in serves both), so Rails' session cookie works without
// CORS or tokens.
const RAILS = 'http://localhost:3000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': RAILS,
      '/cable': { target: RAILS, ws: true }, // Action Cable (call signalling)
    },
  },
})
