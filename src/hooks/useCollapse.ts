import { useId } from 'react'
import { useMediaQuery } from './useMediaQuery'

const DURATION_MS = 200

// Animates a panel open and closed. Spread toggleProps on the button and
// panelProps on the panel, which needs one child with `overflow: hidden` and
// `min-height: 0` to clip its content:
//
//   const { toggleProps, panelProps } = useCollapse(open)
//
// CSS can't animate to `height: auto`, but it can grow a grid row from 0fr to
// 1fr. The panel stays mounted, so what's typed in it survives; `visibility`
// keeps a closed one out of the tab order and away from screen readers.
export function useCollapse(open: boolean) {
  const panelId = useId()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  return {
    toggleProps: { 'aria-expanded': open, 'aria-controls': panelId },
    panelProps: {
      id: panelId,
      style: {
        display: 'grid',
        gridTemplateRows: open ? '1fr' : '0fr',
        visibility: open ? 'visible' : 'hidden',
        transition: reducedMotion ? 'none' : `grid-template-rows ${DURATION_MS}ms ease, visibility ${DURATION_MS}ms`,
      },
    },
  } as const
}
