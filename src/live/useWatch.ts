// Keeps a student connected to a live class while a component is mounted,
// trying again by itself when the connection breaks. Change `round` to start
// over, e.g. when the teacher has reconnected and has new video.
import { useCallback, useEffect, useRef, useState } from 'react'
import { watchStream } from './watchStream'

const MAX_TRIES = 6
const FIRST_WAIT_MS = 1000
const LONGEST_WAIT_MS = 10_000

// lost: gave up trying; retry() starts again.
export type WatchState = 'connecting' | 'live' | 'lost'

// onTrouble runs before each new try: the class may simply have ended.
export function useWatch(liveSessionId: string, round: number, onTrouble: () => void) {
  const [state, setState] = useState<WatchState>('connecting')
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [attempt, setAttempt] = useState(0)
  const tries = useRef(0)
  const trouble = useRef(onTrouble)
  useEffect(() => {
    trouble.current = onTrouble
  })

  useEffect(() => {
    let cancelled = false
    let connection: RTCPeerConnection | null = null

    async function connect() {
      try {
        const watching = await watchStream(liveSessionId)
        if (cancelled) return watching.connection.close()
        connection = watching.connection
        setStream(watching.stream)
        connection.addEventListener('connectionstatechange', follow)
        follow()
      } catch {
        tryAgain()
      }
    }

    function follow() {
      if (cancelled) return
      if (connection?.connectionState === 'connected') {
        tries.current = 0
        setState('live')
      } else if (connection?.connectionState === 'disconnected') {
        setState('connecting') // may recover by itself
      } else if (connection?.connectionState === 'failed') {
        tryAgain()
      }
    }

    function tryAgain() {
      if (cancelled) return
      trouble.current()
      if (tries.current >= MAX_TRIES) return setState('lost')
      setState('connecting')
      const wait = Math.min(FIRST_WAIT_MS * 2 ** tries.current, LONGEST_WAIT_MS)
      tries.current += 1
      clearTimeout(timer)
      timer = setTimeout(() => setAttempt((count) => count + 1), wait)
    }

    // Not straight away, so that React's strict mode (which mounts twice in
    // development) doesn't connect twice.
    let timer = setTimeout(connect, 0)

    return () => {
      cancelled = true
      clearTimeout(timer)
      connection?.close()
    }
  }, [liveSessionId, round, attempt])

  const retry = useCallback(() => {
    tries.current = 0
    setState('connecting')
    setAttempt((count) => count + 1)
  }, [])

  return { state, stream, retry }
}
