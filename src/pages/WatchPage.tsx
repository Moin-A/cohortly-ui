// The student's side of a live class (/cohorts/:cohortId/live). Follows the
// class by itself: it opens when the teacher goes live, carries on when they
// reconnect, and says so when it's over.
import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link, useParams } from 'react-router'
import { useQuery } from 'urql'
import { Button, Icon } from '@cohortly/ui'
import { PILL_BUTTON } from '../components/buttonStyle'
import { graphql } from '../gql'
import { useCohortChannel } from '../hooks/useCohortChannel'
import { useWatch } from '../live/useWatch'
import './LivePage.css'

const WatchQueryDoc = graphql(`
  query Watch($id: ID!) {
    cohort(id: $id) {
      id
      title
      liveSession { id status }
    }
  }
`)

const FRAME_CHECK_MS = 3000

// Whether the picture has stopped although we're connected: the teacher's own
// connection has dropped. Browsers don't report that reliably, so look for
// new frames. (With the camera off there still are some: black ones.)
function usePaused(video: RefObject<HTMLVideoElement | null>, stream: MediaStream | null) {
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (!stream) return
    let last = -1
    const timer = setInterval(() => {
      // Nothing is drawn while the tab is in the background.
      if (!video.current || document.hidden) return void (last = -1)
      const frames = video.current.getVideoPlaybackQuality().totalVideoFrames
      setPaused(frames === last)
      last = frames
    }, FRAME_CHECK_MS)
    return () => {
      clearInterval(timer)
      setPaused(false)
    }
  }, [video, stream])
  return paused
}

// iPhones only let the video itself go full screen, by another name.
function showFullScreen(video: HTMLVideoElement & { webkitEnterFullscreen?: () => void }) {
  if (video.requestFullscreen) video.requestFullscreen().catch(() => {})
  else video.webkitEnterFullscreen?.()
}

function Player({ liveSessionId, round, onTrouble }: { liveSessionId: string; round: number; onTrouble: () => void }) {
  const { state, stream, retry } = useWatch(liveSessionId, round, onTrouble)
  const video = useRef<HTMLVideoElement>(null)
  const paused = usePaused(video, stream)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    const player = video.current
    if (!player || !stream) return
    player.srcObject = stream
    // Browsers refuse sound until you've clicked something on the page (e.g.
    // after a reload): play silently, and the button turns the sound on.
    player.play().catch((error: DOMException) => {
      if (error.name !== 'NotAllowedError') return // replaced by a newer stream
      player.muted = true
      setMuted(true)
      player.play().catch(() => {})
    })
  }, [stream])

  let message: string | null = null
  if (state === 'connecting') message = 'Connecting…'
  else if (state === 'live' && paused) message = 'Waiting for the teacher’s video…'

  return (
    <>
      <div className="live__stage">
        <video ref={video} className="live__video" playsInline muted={muted} aria-label="Live class" />
        {message && <div className="live__overlay" role="status"><p>{message}</p></div>}
        {state === 'lost' && (
          <div className="live__overlay" role="alert">
            <p>We couldn't connect you to the class. Check your internet, then try again.</p>
            <Button variant="onDark" size="sm" type="button" style={PILL_BUTTON} onClick={retry}>Try again</Button>
          </div>
        )}
        {state === 'live' && !paused && <span className="live__badge"><span className="live__dot" /> Live</span>}
      </div>
      <p className="live__note">This class is being recorded. Your camera and microphone are not used.</p>
      <div className="live__controls">
        <button type="button" className="live__toggle" data-off={muted} onClick={() => setMuted(!muted)}>
          <Icon name={muted ? 'volume-x' : 'volume-2'} size={20} />
          {muted ? 'Turn sound on' : 'Turn sound off'}
        </button>
        <span className="live__spacer" />
        <button type="button" className="live__toggle" onClick={() => video.current && showFullScreen(video.current)}>
          <Icon name="maximize" size={20} />
          Full screen
        </button>
      </div>
    </>
  )
}

export function WatchPage() {
  const { cohortId = '' } = useParams()
  const [{ data, error }, refetch] = useQuery({ query: WatchQueryDoc, variables: { id: cohortId }, requestPolicy: 'cache-and-network' })
  const [round, setRound] = useState(0)
  const [ended, setEnded] = useState(false)
  const cohort = data?.cohort
  const live = cohort?.liveSession ?? null

  const refresh = () => refetch({ requestPolicy: 'network-only' })
  useCohortChannel(
    /^\d+$/.test(cohortId) ? Number(cohortId) : null,
    (event) => {
      if (event.type === 'tracks_changed') setRound((count) => count + 1)
      setEnded(event.type === 'stream_ended')
      refresh()
    },
    refresh, // anything missed while this page wasn't connected
  )

  let body
  if (live && !ended) {
    body = <Player key={live.id} liveSessionId={live.id} round={round} onTrouble={refresh} />
  } else if (cohort) {
    body = (
      <div className="live__message" role="status">
        <Icon name={ended ? 'circle-check' : 'radio'} size={32} color="var(--teal-deep)" />
        <h2 className="live__message-title">{ended ? 'The class has ended' : 'No class right now'}</h2>
        <p>{ended ? 'Thanks for joining.' : 'Stay on this page and the class will open when your teacher starts it.'}</p>
      </div>
    )
  } else if (error || data) {
    body = <p className="live__message" role="alert">{error?.message ?? "This cohort isn't available."}</p>
  } else {
    body = <p className="live__message">Loading…</p>
  }

  return (
    <div className="live">
      <Link to={`/cohorts/${cohortId}`} className="live__back"><Icon name="arrow-left" size={16} /> Back to cohort</Link>
      {cohort && <h1 className="live__title">{cohort.title}</h1>}
      {body}
    </div>
  )
}
