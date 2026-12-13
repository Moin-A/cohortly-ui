import react from '@vitejs/plugin-react'
import { defineConfig, type ProxyOptions } from 'vite'

// The Rails API (cohortly repo) runs on port 3000 in development. Proxying it
// here keeps the app and the API on one origin, as in production, so the
// refresh-token cookie needs no CORS setup.
const RAILS = 'http://localhost:3000'

// Keep the browser's Host (localhost:5173). Rails pages (not /api) compare it
// with the Origin header before accepting a POST, as part of CSRF protection.
const rails: ProxyOptions = { target: RAILS, changeOrigin: false }

// For paths the UI may also use as pages later (/recordings): only API calls
// go to Rails; a browser asking for a page still gets the React app.
const apiOnly: ProxyOptions = {
  ...rails,
  bypass: (req) => (req.headers.accept?.includes('text/html') ? req.url : undefined),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': rails,
      '/graphql': rails, // GraphQL (app data)
      '/cable': { ...rails, ws: true }, // Action Cable (call signalling)
      '/up': rails, // health check
      '/rails/active_storage': rails, // uploaded files (cohort images)
      '/recordings': apiOnly,
      '/media_files': apiOnly,
    },
  },
})
