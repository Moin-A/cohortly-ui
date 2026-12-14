// The app's main button look: pill-shaped and a little smaller than the
// package's default. Pass as a Button's style (the package sets its size
// inline, so a class can't override it).
export const PILL_BUTTON = {
  borderRadius: 'var(--radius-full)',
  padding: '10px 22px',
  fontSize: 'var(--text-body-sm-size)',
}

// The same, for tight rows next to a small input.
export const COMPACT_PILL_BUTTON = { ...PILL_BUTTON, padding: '5px 16px' }
