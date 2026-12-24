// Saves a value by itself, a moment after it stops changing. save returns what
// went wrong, if anything; the value is then kept, to try again.
import { useCallback, useEffect, useRef, useState } from 'react'

const PAUSE_MS = 800

export interface Autosave {
  // 'idle' until the first change.
  state: 'idle' | 'saving' | 'saved' | 'failed'
  error?: string
  change: (value: string) => void
  // Saves now; whether everything is saved.
  flush: () => Promise<boolean>
}

export function useAutosave(save: (value: string) => Promise<string | undefined>): Autosave {
  const [status, setStatus] = useState<Pick<Autosave, 'state' | 'error'>>({ state: 'idle' })
  const latestSave = useRef(save)
  useEffect(() => {
    latestSave.current = save
  })
  const unsaved = useRef<string>(undefined)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const running = useRef<Promise<boolean>>(undefined)

  // One save at a time, so an older one can't land on top of a newer one.
  const flush = useCallback((): Promise<boolean> => {
    clearTimeout(timer.current)
    if (running.current) return running.current
    if (unsaved.current === undefined) return Promise.resolve(true)

    async function saveAll() {
      while (unsaved.current !== undefined) {
        const value = unsaved.current
        unsaved.current = undefined
        const error = await latestSave.current(value)
        if (error) {
          unsaved.current ??= value
          setStatus({ state: 'failed', error })
          return false
        }
      }
      setStatus({ state: 'saved' })
      return true
    }
    setStatus({ state: 'saving' })
    running.current = saveAll().finally(() => { running.current = undefined })
    return running.current
  }, [])

  const change = useCallback((value: string) => {
    unsaved.current = value
    setStatus({ state: 'saving' })
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, PAUSE_MS)
  }, [flush])

  // Going to another page saves what's left; closing the tab asks first.
  useEffect(() => {
    const onLeave = (event: BeforeUnloadEvent) => {
      if (unsaved.current !== undefined || running.current) event.preventDefault()
    }
    window.addEventListener('beforeunload', onLeave)
    return () => {
      window.removeEventListener('beforeunload', onLeave)
      void flush()
    }
  }, [flush])

  return { ...status, change, flush }
}
