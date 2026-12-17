// The teacher's side of a live class (/cohorts/:cohortId/live): check the
// camera, go live, end the class. Leaving the page doesn't end the class, so
// a reload or a crash can be recovered from: the cohort page offers to rejoin.
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQuery } from 'urql'
import { Button, Icon } from '@cohortly/ui'
import { api, ApiError } from '../api'
import { PILL_BUTTON } from '../components/buttonStyle'
import { graphql } from '../gql'
import { publishStream } from '../live/publishStream'
import { useCamera } from '../live/useCamera'
import './GoLivePage.css'

const GoLiveQueryDoc = graphql(`
  query GoLive($id: ID!) {
    cohort(id: $id) {
      id
      title
      canEdit
      liveSession { id status startedAt }
    }
  }
`)

// lost: the connection broke and won't come back by itself.
type Phase = 'preview' | 'connecting' | 'live' | 'lost' | 'ended'

function messageFor(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Check your internet and try again.'
}

// 75 → "1:15", 3675 → "1:01:15"
function clock(seconds: number): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const minutes = Math.floor(seconds / 60)
  const rest = pad(seconds % 60)
  return minutes < 60 ? `${minutes}:${rest}` : `${Math.floor(minutes / 60)}:${pad(minutes % 60)}:${rest}`
}

function Elapsed({ since }: { since: string }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  return <span className="go-live__clock">{clock(Math.max(0, Math.floor((now - Date.parse(since)) / 1000)))}</span>
}

// Turns one kind of track off and on: students get silence, or a black picture.
function TrackToggle({ stream, kind }: { stream: MediaStream; kind: 'audio' | 'video' }) {
  const [on, setOn] = useState(true)
  const label = kind === 'audio' ? (on ? 'Mute' : 'Unmute') : on ? 'Camera off' : 'Camera on'
  const icon = kind === 'audio' ? (on ? 'mic' : 'mic-off') : on ? 'video' : 'video-off'

  function toggle() {
    stream.getTracks().filter((track) => track.kind === kind).forEach((track) => { track.enabled = !on })
    setOn(!on)
  }

  return (
    <button type="button" className="go-live__toggle" data-off={!on} onClick={toggle}>
      <Icon name={icon} size={20} />
      {label}
    </button>
  )
}

function Studio({ cohort, onChanged }: { cohort: LiveCohort; onChanged: () => void }) {
  const { stream, error: cameraError, retry, stop } = useCamera()
  const video = useRef<HTMLVideoElement>(null)
  const connection = useRef<RTCPeerConnection | null>(null)
  const [phase, setPhase] = useState<Phase>('preview')
  // The class started here, before the query catches up with it.
  const [startedId, setStartedId] = useState<string | null>(null)
  const sessionId = startedId ?? cohort.liveSession?.id ?? null
  const [startedAt, setStartedAt] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [ending, setEnding] = useState(false)

  const onAir = phase === 'connecting' || phase === 'live' || phase === 'lost'

  useEffect(() => {
    if (video.current) video.current.srcObject = stream
  }, [stream])

  useEffect(() => () => connection.current?.close(), [])

  // Ask before closing the tab in the middle of a class.
  useEffect(() => {
    if (!onAir) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [onAir])

  async function goLive() {
    if (!stream) return
    const before = phase
    setError(null)
    setPhase('connecting')
    try {
      const id = sessionId ?? String((await api.live.start(cohort.id)).id)
      setStartedId(id)
      connection.current?.close()
      const { connection: opened, liveSession } = await publishStream(id, stream)
      connection.current = opened
      setStartedAt(liveSession.started_at)

      const follow = () => {
        if (connection.current !== opened) return // replaced by a newer one
        if (opened.connectionState === 'connected') setPhase('live')
        else if (opened.connectionState === 'disconnected') setPhase('connecting') // may recover by itself
        else if (opened.connectionState === 'failed') setPhase('lost')
      }
      opened.addEventListener('connectionstatechange', follow)
      follow()
      onChanged()
    } catch (problem) {
      setError(messageFor(problem))
      setPhase(before)
      // Started in another tab, or ended meanwhile: find out which.
      if (problem instanceof ApiError && problem.status === 409) {
        setStartedId(null)
        onChanged()
      }
    }
  }

  async function end() {
    if (!sessionId) return
    setError(null)
    setEnding(true)
    try {
      await api.live.end(sessionId)
      connection.current?.close()
      connection.current = null
      stop()
      setPhase('ended')
      onChanged()
    } catch (problem) {
      setError(messageFor(problem))
    } finally {
      setEnding(false)
      setConfirming(false)
    }
  }

  if (phase === 'ended') {
    return (
      <div className="go-live__message">
        <Icon name="circle-check" size={32} color="var(--teal-deep)" />
        <h2 className="go-live__message-title">Class ended</h2>
        <Link to={`/cohorts/${cohort.id}`}>Back to {cohort.title}</Link>
      </div>
    )
  }

  const rejoining = cohort.liveSession?.status === 'live'
  return (
    <>
      <div className="go-live__stage">
        <video ref={video} className="go-live__video" autoPlay playsInline muted aria-label="Your camera" />
        {!stream && (
          <div className="go-live__overlay" role={cameraError ? 'alert' : 'status'}>
            <p>{cameraError ?? 'Starting your camera… Allow it if your browser asks.'}</p>
            {cameraError && <Button variant="onDark" size="sm" type="button" style={PILL_BUTTON} onClick={retry}>Try again</Button>}
          </div>
        )}
        {phase === 'live' && (
          <span className="go-live__badge"><span className="go-live__dot" /> Live {startedAt && <Elapsed since={startedAt} />}</span>
        )}
        {phase === 'connecting' && <span className="go-live__badge go-live__badge--quiet" role="status">Connecting…</span>}
        {phase === 'lost' && <span className="go-live__badge go-live__badge--quiet" role="alert">Connection lost</span>}
      </div>

      {error && <p className="go-live__error" role="alert">{error}</p>}

      <div className="go-live__controls">
        {stream && <TrackToggle key={`audio-${stream.id}`} stream={stream} kind="audio" />}
        {stream && <TrackToggle key={`video-${stream.id}`} stream={stream} kind="video" />}
        <span className="go-live__spacer" />

        {phase === 'preview' && (
          <Button variant="primary" type="button" icon="radio" style={PILL_BUTTON} disabled={!stream} onClick={goLive}>
            {rejoining ? 'Rejoin class' : 'Go live'}
          </Button>
        )}
        {phase === 'lost' && (
          <Button variant="primary" type="button" icon="refresh-cw" style={PILL_BUTTON} onClick={goLive}>Reconnect</Button>
        )}
        {(onAir || rejoining) && sessionId && (confirming ? (
          <span className="go-live__confirm">
            End the class for everyone?
            <button type="button" className="go-live__end" onClick={end} disabled={ending}>{ending ? 'Ending…' : 'Yes, end it'}</button>
            <Button variant="ghost" size="sm" type="button" onClick={() => setConfirming(false)}>Cancel</Button>
          </span>
        ) : (
          <button type="button" className="go-live__end" onClick={() => setConfirming(true)}>End class</button>
        ))}
      </div>
    </>
  )
}

interface LiveCohort {
  id: string
  title: string
  liveSession: { id: string; status: string } | null
}

export function GoLivePage() {
  const { cohortId = '' } = useParams()
  const [{ data, error }, refetch] = useQuery({ query: GoLiveQueryDoc, variables: { id: cohortId }, requestPolicy: 'cache-and-network' })
  const cohort = data?.cohort

  let body
  if (cohort?.canEdit) {
    body = <Studio cohort={cohort} onChanged={() => refetch({ requestPolicy: 'network-only' })} />
  } else if (error) {
    body = <p className="go-live__message" role="alert">{error.message}</p>
  } else if (data) {
    body = <p className="go-live__message">Only this cohort's teacher can go live.</p>
  } else {
    body = <p className="go-live__message">Loading…</p>
  }

  return (
    <div className="go-live">
      <Link to={`/cohorts/${cohortId}`} className="go-live__back"><Icon name="arrow-left" size={16} /> Back to cohort</Link>
      {cohort && <h1 className="go-live__title">{cohort.title}</h1>}
      {body}
    </div>
  )
}
