import { useEffect, useState } from 'react'
import { api, BaseApi } from '../api'

const CHECK_EVERY_MS = 30_000

type Status = 'checking' | 'up' | 'down'

// The logo comes from the backend (Rails' public/icon.svg), so changing it
// there changes it here. The dot shows whether the backend answers /up.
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
      <img src={BaseApi.url('/icon.svg')} alt="Cohortly" width={48} height={48} />
      <span className={`backend-status backend-status--${status}`} aria-label={`Backend ${status}`} />
    </div>
  )
}
