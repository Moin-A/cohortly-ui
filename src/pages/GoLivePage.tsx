// The teacher's side of a live session (/cohorts/:cohortId/live/:activityId):
// check the camera, go live, end the class. Leaving the page doesn't end the class, so
// a reload or a crash can be recovered from: the cohort page offers to rejoin.
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQuery } from 'urql'
import { Button, Icon } from '@cohortly/ui'
import { api, ApiError } from '../api'
import { PILL_BUTTON } from '../components/buttonStyle'
import { graphql } from '../gql'
import { publishStream } from '../live/publishStream'
import { recordStream, type Recording } from '../live/recordStream'
import { useCamera } from '../live/useCamera'
import './LivePage.css'

const GoLiveQueryDoc = graphql(`
  query GoLive($cohortId: ID!, $activityId: ID!) {
    cohort(id: $cohortId) {
      id
      title
      canEdit
    }
    activity(id: $activityId) {
      id
      title
      item {
        __typename
        ... on LiveSession { id status }
      }
    }
  }
`)

// lost: the connection broke and won't come back by itself.
type Phase = 'preview' | 'connecting' | 'live' | 'lost' | 'ended'

// The recording, which goes on by itself when the live connection drops.
type Saving = 'none' | 'recording' | 'saving' | 'saved' | 'failed'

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
  return <span className="live__clock">{clock(Math.max(0, Math.floor((now - Date.parse(since)) / 1000)))}</span>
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
    <button type="button" className="live__toggle" data-off={!on} onClick={toggle}>
      <Icon name={icon} size={20} />
      {label}
    </button>
  )
}

function Studio({ cohort, session, onChanged }: StudioProps) {
  const { stream, error: cameraError, retry, stop } = useCamera()
  const video = useRef<HTMLVideoElement>(null)
  const connection = useRef<RTCPeerConnection | null>(null)
  const [phase, setPhase] = useState<Phase>('preview')
  // Started here, before the query catches up with it.
  const [started, setStarted] = useState(false)
  const [startedAt, setStartedAt] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [ending, setEnding] = useState(false)

  const recording = useRef<Recording | null>(null)
  const [saving, setSaving] = useState<Saving>('none')

  const onAir = phase === 'connecting' || phase === 'live' || phase === 'lost'

  useEffect(() => {
    if (video.current) video.current.srcObject = stream
  }, [stream])

  useEffect(() => () => {
    connection.current?.close()
    recording.current?.finish().catch(() => {}) // carries on while the app stays open
  }, [])

  // Ask before closing the tab in the middle of a class, or of saving it.
  const busy = onAir || saving === 'saving'
  useEffect(() => {
    if (!busy) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [busy])

  function startRecording(id: string) {
    if (!stream || recording.current) return // a reconnect: still recording
    recording.current = recordStream(id, stream, () => {
      recording.current = null
      setSaving('failed')
    })
    setSaving(recording.current ? 'recording' : 'failed')
  }

  async function saveRecording() {
    if (!recording.current) return
    setSaving('saving')
    try {
      await recording.current.finish()
      setSaving('saved')
    } catch {
      setSaving('failed')
    }
  }

  async function goLive() {
    if (!stream) return
    const before = phase
    setError(null)
    setPhase('connecting')
    try {
      if (!started && session.status !== 'starting' && session.status !== 'live') await api.live.start(session.id)
      setStarted(true)
      connection.current?.close()
      const { connection: opened, liveSession } = await publishStream(session.id, stream)
      connection.current = opened
      setStartedAt(liveSession.started_at)
      startRecording(session.id)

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
        setStarted(false)
        onChanged()
      }
    }
  }

  async function end() {
    setError(null)
    setEnding(true)
    try {
      await api.live.end(session.id)
      connection.current?.close()
      connection.current = null
      saveRecording() // before the camera stops; not awaited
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
      <div className="live__message">
        <Icon name="circle-check" size={32} color="var(--teal-deep)" />
        <h2 className="live__message-title">Class ended</h2>
        {saving === 'saving' && <p role="status">Saving the recording… Keep this page open.</p>}
        {saving === 'saved' && <p role="status">The recording is saved.</p>}
        {saving === 'failed' && <p role="alert">We couldn't save the whole recording. The part that arrived will be kept.</p>}
        <Link to={`/cohorts/${cohort.id}`}>Back to {cohort.title}</Link>
      </div>
    )
  }

  const rejoining = session.status === 'live'
  return (
    <>
      <div className="live__stage">
        <video ref={video} className="live__video live__video--mirrored" autoPlay playsInline muted aria-label="Your camera" />
        {!stream && (
          <div className="live__overlay" role={cameraError ? 'alert' : 'status'}>
            <p>{cameraError ?? 'Starting your camera… Allow it if your browser asks.'}</p>
            {cameraError && <Button variant="onDark" size="sm" type="button" style={PILL_BUTTON} onClick={retry}>Try again</Button>}
          </div>
        )}
        {phase === 'live' && (
          <span className="live__badge"><span className="live__dot" /> Live {startedAt && <Elapsed since={startedAt} />}</span>
        )}
        {phase === 'connecting' && <span className="live__badge live__badge--quiet" role="status">Connecting…</span>}
        {phase === 'lost' && <span className="live__badge live__badge--quiet" role="alert">Connection lost</span>}
      </div>

      {error && <p className="live__error" role="alert">{error}</p>}
      {saving === 'failed'
        ? <p className="live__error" role="alert">Recording has stopped. Your class is still live.</p>
        : <p className="live__note">{saving === 'recording' ? 'This class is being recorded.' : 'Your class will be recorded.'}</p>}

      <div className="live__controls">
        {stream && <TrackToggle key={`audio-${stream.id}`} stream={stream} kind="audio" />}
        {stream && <TrackToggle key={`video-${stream.id}`} stream={stream} kind="video" />}
        <span className="live__spacer" />

        {phase === 'preview' && (
          <Button variant="primary" type="button" icon="radio" style={PILL_BUTTON} disabled={!stream} onClick={goLive}>
            {rejoining ? 'Rejoin class' : 'Go live'}
          </Button>
        )}
        {phase === 'lost' && (
          <Button variant="primary" type="button" icon="refresh-cw" style={PILL_BUTTON} onClick={goLive}>Reconnect</Button>
        )}
        {(onAir || rejoining) && (confirming ? (
          <span className="live__confirm">
            End the class for everyone?
            <button type="button" className="live__end" onClick={end} disabled={ending}>{ending ? 'Ending…' : 'Yes, end it'}</button>
            <Button variant="ghost" size="sm" type="button" onClick={() => setConfirming(false)}>Cancel</Button>
          </span>
        ) : (
          <button type="button" className="live__end" onClick={() => setConfirming(true)}>End class</button>
        ))}
      </div>
    </>
  )
}

interface StudioProps {
  cohort: { id: string; title: string }
  session: { id: string; status: string }
  onChanged: () => void
}

export function GoLivePage() {
  const { cohortId = '', activityId = '' } = useParams()
  const [{ data, error }, refetch] = useQuery({ query: GoLiveQueryDoc, variables: { cohortId, activityId }, requestPolicy: 'cache-and-network' })
  const cohort = data?.cohort
  const item = data?.activity?.item

  let body
  if (cohort?.canEdit && item?.__typename === 'LiveSession') {
    body = <Studio cohort={cohort} session={item} onChanged={() => refetch({ requestPolicy: 'network-only' })} />
  } else if (error) {
    body = <p className="live__message" role="alert">{error.message}</p>
  } else if (cohort?.canEdit) {
    body = <p className="live__message">This live session isn't available.</p>
  } else if (data) {
    body = <p className="live__message">Only this cohort's teacher can go live.</p>
  } else {
    body = <p className="live__message">Loading…</p>
  }

  return (
    <div className="live">
      <Link to={`/cohorts/${cohortId}`} className="live__back"><Icon name="arrow-left" size={16} /> Back to cohort</Link>
      {data?.activity && <h1 className="live__title">{data.activity.title}</h1>}
      {body}
    </div>
  )
}
