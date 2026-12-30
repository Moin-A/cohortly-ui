// Plays a class recording, as HLS. Rails gives out the lists of pieces, to the
// cohort's members only; the pieces come straight from storage, by the signed
// links in those lists.
import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import { Button } from '@cohortly/ui'
import { BaseApi } from '../api'
import { PILL_BUTTON } from './buttonStyle'

export function RecordingPlayer({ recordingId }: { recordingId: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  // Nothing is downloaded until someone presses Play.
  const [opened, setOpened] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !Hls.isSupported()) return
    const lists = new URL(BaseApi.url(`/api/recordings/${recordingId}/hls/`), window.location.href).href
    const hls = new Hls({
      xhrSetup: async (xhr, url) => {
        if (!url.startsWith(lists)) return // storage must not get the access token
        const token = await BaseApi.freshAccessToken()
        xhr.open('GET', url)
        xhr.setRequestHeader('Authorization', `Bearer ${token}`)
      },
    })
    hls.on(Hls.Events.ERROR, (_event, { fatal }) => fatal && setFailed(true))
    hls.loadSource(`${lists}master.m3u8`)
    hls.attachMedia(video)
    return () => hls.destroy()
  }, [recordingId, opened])

  if (!Hls.isSupported()) return <p className="cohorts-list__message">This browser can't play recordings. Please update it.</p>
  if (failed) return <p className="cohorts-list__message" role="alert">The recording stopped loading. Refresh the page to try again.</p>
  return (
    <div className="live__stage">
      {opened ? (
        <video ref={videoRef} className="live__video" controls autoPlay playsInline aria-label="Class recording" />
      ) : (
        <div className="live__overlay">
          <Button variant="onDark" size="sm" icon="play" type="button" style={PILL_BUTTON} onClick={() => setOpened(true)}>Play</Button>
        </div>
      )}
    </div>
  )
}
