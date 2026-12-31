// Beside "Go live" on a planned class: upload a video of it instead.
import { useRef, useState } from 'react'
import { Icon } from '@cohortly/ui'
import { uploadVideo, VIDEO_TYPES } from '../live/uploadVideo'

interface UploadVideoProps {
  liveSessionId: string
  title: string
  // Why the last one didn't work.
  problem?: string
  onUploaded: () => void
}

export function UploadVideo({ liveSessionId, title, problem, onUploaded }: UploadVideoProps) {
  const input = useRef<HTMLInputElement>(null)
  const [wrongFile, setWrongFile] = useState(false)

  async function upload(file: File | undefined) {
    if (!file) return
    const usable = VIDEO_TYPES.includes(file.type) && file.size > 0
    setWrongFile(!usable)
    if (!usable) return
    await uploadVideo(liveSessionId, file)
    onUploaded()
  }

  const message = wrongFile ? 'Choose an MP4, MOV or WebM video.' : problem
  return (
    <>
      <button type="button" className="cohort-activity__open" aria-label={`Upload video: ${title}`} onClick={() => input.current?.click()}>
        <Icon name="upload" size={14} /> Upload video
      </button>
      <input ref={input} type="file" accept={VIDEO_TYPES.join()} hidden
        onChange={({ target }) => {
          upload(target.files?.[0])
          target.value = '' // so the same file can be chosen again
        }} />
      {message && <span className="cohort-activity__problem" role="alert">{message}</span>}
    </>
  )
}
