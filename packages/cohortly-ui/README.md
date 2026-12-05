# @cohortly/ui

Tokens, global styles and 23 React components for Cohortly. Plain ES modules with no JSX, so any bundler can use them (Vite, Next.js, CRA, Remix) without extra config.

## Install

Copy this folder into your repo (e.g. `packages/cohortly-ui`), then from your app:

```bash
npm install ./packages/cohortly-ui lucide-react
# or publish it to your registry and: npm install @cohortly/ui lucide-react
```

## Use

```jsx
// once, at your app entry (main.jsx / _app.jsx / layout.tsx)
import '@cohortly/ui/styles.css';

import { TopNav, Button, Card, Badge } from '@cohortly/ui';

export default function App() {
  return (
    <>
      <TopNav links={['For instructors', 'For learners', 'Pricing']} ctaLabel="Get started" />
      <Button variant="primary">Start teaching</Button>
      <Badge tone="teal">Live</Badge>
    </>
  );
}
```

## What's inside

- `styles.css` — imports every token file plus Inter from Google Fonts and a small reset (`tokens/base.css`). If you already have a reset, import the token files individually instead: `@cohortly/ui/tokens/colors.css` etc.
- `dist/` — components, compiled from JSX to `React.createElement`. Types in `dist/index.d.ts`.
- `assets/` — `logo.svg` (lockup) and `logo-mark.svg`. The `Logo` component inlines the mark, so you don't need to serve these.

Components: Badge, Button, Card, ComparisonTable, CtaBanner, FaqAccordion, FooterRegion, HeroBand, Icon, Logo, LogoMark, LogoWall, MockupFrame, PillTabs, PricingCard, PromoBanner, SearchPill, SegmentedTabs, StatRow, Tag, TestimonialCard, TextInput, TopNav.

## Notes

- **Icons** come from `lucide-react` (a peer dependency). `<Icon name="calendar-days" />` takes Lucide's kebab-case names. It looks icons up by name, so the full Lucide set is bundled. If bundle size matters, import the glyphs you need from `lucide-react` directly.
- **Next.js App Router:** components that hold state (Button, PillTabs, SegmentedTabs, TextInput, SearchPill, FaqAccordion) need `'use client'`. Import them from a client component, or wrap the package in one.
- `logoBase` on `TopNav` / `FooterRegion` and `base` on `Logo` are no longer needed and are ignored.
- Rules for using each component live in the design-system project's `readme.md` and `components/**/*.prompt.md`.
