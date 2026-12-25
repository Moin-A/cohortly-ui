import { BaseApi } from '../BaseApi'

export interface LiveSession {
  id: number
  cohort_id: number
  status: 'scheduled' | 'starting' | 'live' | 'ended'
  started_at: string | null
  ended_at: string | null
}

// mid: the track's slot in the browser's SDP offer.
export interface PublishedTrack {
  mid: string
  track_name: string
}

// Live classes (Api::LiveSessionsController and
// Api::LiveSessionParticipantsController). Going live is start, connect,
// publish; after a dropped connection, connect and publish again.
export class LiveApi extends BaseApi {
  // One that's planned in a chapter.
  start(id: string | number) {
    return this.post<LiveSession>(`/api/live_sessions/${id}/start`)
  }

  connect(id: string | number) {
    return this.post<{ role: 'teacher' | 'student' }>(`/api/live_sessions/${id}/participant`)
  }

  // Sends the browser's SDP offer; sdp in the result is the answer to it.
  publish(id: string | number, sdp: string, tracks: PublishedTrack[]) {
    return this.post<LiveSession & { sdp: string }>(`/api/live_sessions/${id}/publish`, { body: { sdp, tracks } })
  }

  // A student asks for the class's video; sdp is Cloudflare's offer.
  watch(id: string | number) {
    return this.post<{ sdp: string }>(`/api/live_sessions/${id}/watch`)
  }

  // ...and sends the browser's answer to it.
  acceptWatch(id: string | number, sdp: string) {
    return this.put<null>(`/api/live_sessions/${id}/watch`, { body: { sdp } })
  }

  end(id: string | number) {
    return this.post<LiveSession>(`/api/live_sessions/${id}/end`)
  }
}
