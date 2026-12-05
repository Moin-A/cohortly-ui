import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@cohortly/ui/styles.css'
import './type-scale.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
