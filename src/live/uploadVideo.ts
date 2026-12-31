// Uploads a video file for a class that wasn't held live. It goes straight to
// storage in parts, like a recording (recordStream.ts), a few at a time.
// Uploads are kept here, not in a component, so they carry on while the
// teacher looks at other pages of the app.
import { useSyncExternalStore } from 'react'
import { api, ApiError } from '../api'
import { retrying } from './recordStream'

export const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm']

const PART_BYTES = 8 * 1024 * 1024 // storage wants them all the same size, except the last
const AT_ONCE = 3
// A part that stops moving this long is sent again, over a new connection.
const STALLED_AFTER_MS = 30_000

export type Upload =
  | { state: 'sending'; percent: number }
  | { state: 'sent'; recordingId: string }
  | { state: 'stopped'; error: string }

// The latest one of each class, by live session id.
const uploads = new Map<string, Upload>()
const listeners = new Set<() => void>()

function update(liveSessionId: string, upload: Upload) {
  uploads.set(liveSessionId, upload)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Undefined if nothing was uploaded for this class since the app was opened.
export function useUpload(liveSessionId: string): Upload | undefined {
  return useSyncExternalStore(subscribe, () => uploads.get(liveSessionId))
}

let sending = 0
const askBeforeClosing = (event: BeforeUnloadEvent) => event.preventDefault()

// XMLHttpRequest, as fetch can't say how much it has sent.
function put(url: string, body: Blob, onSent: (bytes: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    let stalled: ReturnType<typeof setTimeout>
    const moving = () => {
      clearTimeout(stalled)
      stalled = setTimeout(() => request.abort(), STALLED_AFTER_MS)
    }
    request.upload.addEventListener('progress', ({ loaded }) => {
      moving()
      onSent(loaded)
    })
    request.addEventListener('loadend', () => {
      clearTimeout(stalled)
      if (request.status >= 200 && request.status < 300) resolve()
      else reject(new Error(`storage answered ${request.status}`)) // 0: stalled, or no internet
    })
    request.open('PUT', url)
    moving()
    request.send(body)
  })
}

// Resolves once all of it has arrived, for Rails to process, or it stopped:
// useUpload says which.
export async function uploadVideo(liveSessionId: string, file: File): Promise<void> {
  const parts = Math.ceil(file.size / PART_BYTES)
  const sent = new Array<number>(parts).fill(0)
  let next = 0
  let percent = 0

  async function sendParts(id: number) {
    while (next < parts) {
      const index = next++
      const body = file.slice(index * PART_BYTES, (index + 1) * PART_BYTES)
      await retrying(async () => {
        const { url } = await api.recordings.signPart(id, index + 1) // a new link for each try: they expire
        await put(url, body, (bytes) => {
          sent[index] = bytes
          const now = Math.floor((100 * sent.reduce((a, b) => a + b, 0)) / file.size)
          if (now !== percent && next !== Infinity) update(liveSessionId, { state: 'sending', percent: (percent = now) })
        })
      })
    }
  }

  sending += 1
  update(liveSessionId, { state: 'sending', percent })
  window.addEventListener('beforeunload', askBeforeClosing)
  try {
    const { id } = await retrying(() => api.recordings.start(liveSessionId, file.type))
    await Promise.all(Array.from({ length: AT_ONCE }, () => sendParts(id)))
    await retrying(() => api.recordings.complete(id))
    update(liveSessionId, { state: 'sent', recordingId: String(id) })
  } catch (problem) {
    next = Infinity // the other parts stop too
    const error = problem instanceof ApiError ? problem.message : 'The upload stopped. Check your internet and try again.'
    update(liveSessionId, { state: 'stopped', error })
  } finally {
    sending -= 1
    if (sending === 0) window.removeEventListener('beforeunload', askBeforeClosing)
  }
}
