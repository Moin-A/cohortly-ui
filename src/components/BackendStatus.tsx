import { useEffect, useState } from 'react'
import { api } from '../api'

const CHECK_EVERY_MS = 30_000

type Status = 'checking' | 'up' | 'down'

// A dot showing whether the backend answers /up.
export function BackendStatus() {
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

  return <span className={`backend-status backend-status--${status}`} title={`Backend ${status}`} aria-label={`Backend ${status}`} />
}
