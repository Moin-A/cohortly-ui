import { useEffect, useState } from 'react'
import { LogoMark } from '@cohortly/ui'
import { api } from '../api'

const CHECK_EVERY_MS = 30_000

type Status = 'checking' | 'up' | 'down'

// The Cohortly mark (drawn inline by @cohortly/ui, so it shows even when the
// backend is down), with a dot showing whether the backend answers /up.
export function BackendLogo() {
  const [status, setStatus] = useState<Status>('checking')

  useEffect(() => {
    const controller = new AbortController()
    const check = async () => setStatus((await api.health.isUp(controller.signal)) ? 'up' : 'down')
    check()
    const timer = setInterval(check, CHECK_EVERY_MS)
    return () => {
      controller.abort()
      clearInterval(timer)
    }
  }, [])

  return (
    <div className="backend-logo" title={`Backend ${status}`}>
      <LogoMark height={44} aria-label="Cohortly" />
      <span className={`backend-status backend-status--${status}`} aria-label={`Backend ${status}`} />
    </div>
  )
}
