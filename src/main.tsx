import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '@cohortly/ui/styles.css'
import './type-scale.css'
import App from './App.tsx'

// A page loaded later is gone from the server once a new version is live:
// reload to get that version.
window.addEventListener('vite:preloadError', () => window.location.reload())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Nothing slides for people who ask their device for reduced motion. */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
