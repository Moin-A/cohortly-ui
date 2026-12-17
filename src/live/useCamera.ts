// The camera and microphone while a component is mounted. They're released
// (and the browser's recording light goes off) when it unmounts or on stop().
import { useCallback, useEffect, useState } from 'react'

function reason(error: unknown): string {
  switch (error instanceof DOMException ? error.name : '') {
    case 'NotAllowedError':
      return 'Cohortly needs your camera and microphone. Allow them in your browser, then try again.'
    case 'NotFoundError':
      return "We couldn't find a camera and microphone. Connect them, then try again."
    case 'NotReadableError':
      return 'Your camera or microphone is in use by another app. Close it, then try again.'
    default:
      return "We couldn't start your camera and microphone. Try again."
  }
}

const VIDEO = { width: { ideal: 1280 }, height: { ideal: 720 } }
const AUDIO = { echoCancellation: true, noiseSuppression: true }

export function useCamera() {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    let opened: MediaStream | null = null
    const release = () => opened?.getTracks().forEach((track) => track.stop())

    async function open() {
      try {
        opened = await navigator.mediaDevices.getUserMedia({ video: VIDEO, audio: AUDIO })
        if (cancelled) release()
        else setStream(opened)
      } catch (problem) {
        if (!cancelled) setError(reason(problem))
      }
    }
    open()

    return () => {
      cancelled = true
      release()
    }
  }, [attempt])

  const retry = useCallback(() => {
    setError(null)
    setAttempt((count) => count + 1)
  }, [])
  const stop = useCallback(() => stream?.getTracks().forEach((track) => track.stop()), [stream])

  return { stream, error, retry, stop }
}
