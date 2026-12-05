import react from '@vitejs/plugin-react'
import { defineConfig, type ProxyOptions } from 'vite'

// The Rails API (cohortly repo) runs on port 3000 in development. Proxying it
// here keeps the app and the API on one origin, as in production
// (www.cohortly.co.in serves both), so Rails' session cookie works without
// CORS or tokens.
const RAILS = 'http://localhost:3000'

// For paths the UI may also use as pages later (/recordings): only API calls
// go to Rails; a browser asking for a page still gets the React app.
const apiOnly: ProxyOptions = {
  target: RAILS,
  bypass: (req) => (req.headers.accept?.includes('text/html') ? req.url : undefined),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': RAILS,
      '/cable': { target: RAILS, ws: true }, // Action Cable (call signalling)
      '/up': RAILS, // health check
      '/icon.svg': RAILS, // the logo, served by the backend
      '/recordings': apiOnly,
      '/media_files': apiOnly,
    },
  },
})
