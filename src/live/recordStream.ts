// Records a live class in the teacher's browser and uploads it while the
// class goes on. Storage wants parts of at least 5 MB, all the same size
// except for the last, so the video is collected until there's enough for
// one. Parts go up one at a time, in order; when the internet drops they wait
// here and are retried.
import { api, ApiError } from '../api'

// The first one this browser supports: WebM in Chrome and Firefox, MP4 in Safari.
const TYPES = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
// Modest, as the teacher is sending the live video at the same time.
const VIDEO_BITS_PER_SECOND = 1_500_000
const COLLECT_EVERY_MS = 1000
const PART_BYTES = 5 * 1024 * 1024
const MAX_TRIES = 20 // about 8 minutes
const FIRST_WAIT_MS = 1000
const LONGEST_WAIT_MS = 30_000

export interface Recording {
  // Stops recording and resolves once everything is saved. Rejects if it
  // couldn't be; what was already uploaded is then saved by Rails, later.
  finish: () => Promise<void>
}

export async function retrying<T>(action: () => Promise<T>): Promise<T> {
  for (let tries = 1; ; tries += 1) {
    try {
      return await action()
    } catch (error) {
      const refused = error instanceof ApiError && error.status < 500
      if (refused || tries >= MAX_TRIES) throw error
      await new Promise((resolve) => setTimeout(resolve, Math.min(FIRST_WAIT_MS * 2 ** (tries - 1), LONGEST_WAIT_MS)))
    }
  }
}

// onFailed: recording has stopped for good, though the class goes on.
// Returns null if this browser can't record.
export function recordStream(liveSessionId: string | number, stream: MediaStream, onFailed: () => void): Recording | null {
  const mimeType = window.MediaRecorder && TYPES.find((type) => MediaRecorder.isTypeSupported(type))
  if (!mimeType) return null

  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: VIDEO_BITS_PER_SECOND })
  const stopped = new Promise((resolve) => recorder.addEventListener('stop', resolve, { once: true }))
  let collected: Blob[] = []
  let bytes = 0
  let parts = 0
  let failed = false
  let finishing: Promise<void> | null = null

  const opened = retrying(() => api.recordings.start(liveSessionId, mimeType))
  let uploads: Promise<unknown> = opened
  uploads.catch(fail)

  function fail() {
    if (failed) return
    failed = true
    collected = []
    if (recorder.state !== 'inactive') recorder.stop()
    onFailed()
  }

  function uploadPart() {
    const video = new Blob(collected, { type: mimeType })
    const body = video.slice(0, PART_BYTES, mimeType)
    const partNumber = (parts += 1)
    collected = [video.slice(PART_BYTES)] // the start of the next one
    bytes = collected[0].size
    uploads = uploads.then(() => retrying(async () => {
      const { id } = await opened
      const { url } = await api.recordings.signPart(id, partNumber) // a new link for each try: they expire
      const response = await fetch(url, { method: 'PUT', body })
      if (!response.ok) throw new Error(`storage answered ${response.status}`)
    }))
    uploads.catch(fail)
  }

  async function finish() {
    if (recorder.state !== 'inactive') recorder.stop()
    await stopped // the last of the video arrives just before this
    while (bytes > 0 && !failed) uploadPart()
    await uploads
    const { id } = await opened
    await retrying(() => api.recordings.complete(id))
  }

  recorder.addEventListener('dataavailable', ({ data }) => {
    if (failed || data.size === 0) return
    collected.push(data)
    bytes += data.size
    while (bytes >= PART_BYTES) uploadPart()
  })
  recorder.start(COLLECT_EVERY_MS)

  return { finish: () => (finishing ??= finish()) }
}
