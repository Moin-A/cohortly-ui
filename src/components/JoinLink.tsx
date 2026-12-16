// A cohort's join link, with a button to copy it.
import { useEffect, useState } from 'react'
import { Button } from '@cohortly/ui'
import { COMPACT_PILL_BUTTON } from './buttonStyle'
import './JoinLink.css'

export function JoinLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      // Not allowed to use the clipboard: the link can still be selected.
    }
  }

  return (
    <div className="join-link">
      <input className="join-link__url" aria-label="Join link" value={url} readOnly onFocus={(event) => event.target.select()} />
      <Button variant="secondary" size="sm" type="button" icon={copied ? 'check' : 'copy'} style={COMPACT_PILL_BUTTON} onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </Button>
    </div>
  )
}
