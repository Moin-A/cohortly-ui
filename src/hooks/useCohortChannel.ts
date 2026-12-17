// Live updates for one cohort, from Rails' CohortChannel. Only the cohort's
// teacher and its enrolled students are let in.
import { useEffect, useRef } from 'react'
import { subscribe } from '../api/cable'

export type CohortEvent =
  | { type: 'stream_started'; live_session_id: number }
  | { type: 'tracks_changed'; live_session_id: number }
  | { type: 'stream_ended'; live_session_id: number }

// Calls onEvent for each event while the component is mounted. Pass null to
// subscribe to nothing. onConnected runs each time updates (re)start: reload
// there, as events sent before that were missed.
export function useCohortChannel(cohortId: number | null, onEvent: (event: CohortEvent) => void, onConnected?: () => void) {
  // The latest callbacks, without resubscribing every render.
  const handlers = useRef({ onEvent, onConnected })
  useEffect(() => {
    handlers.current = { onEvent, onConnected }
  })

  useEffect(() => {
    if (cohortId === null) return
    let unsubscribe: (() => void) | null = null
    let cancelled = false

    subscribe<CohortEvent>({ channel: 'CohortChannel', cohort_id: cohortId }, (event) => handlers.current.onEvent(event),
      () => handlers.current.onConnected?.())
      .then((stop) => {
        if (cancelled) stop()
        else unsubscribe = stop
      })
      .catch(() => {
        // Not signed in, or Rails unreachable: no live updates.
      })

    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [cohortId])
}
