# @cohortly/ui 0.3.0

```bash
npm install ./cohortly-ui lucide-react
```

```jsx
import '@cohortly/ui/styles.css';            // once, at the app entry
import { Logo, Button, TopNav } from '@cohortly/ui';
```

- `examples/AuthPage.jsx` (+ `AuthPage.css`): log in / sign up / invite / reset.
- Components that hold state need `'use client'` under the Next.js App Router.

## Changelog
- 0.3.0: Plus Jakarta Sans; navy headings on a blue-white page (`--page`); 600/700 weights; 14px buttons, pill at `size="lg"`; 16px cards; softer navy-tinted shadows; taller nav without a border (`bordered` prop to restore).
- 0.2.0: new logo mark; tags, badges and tabs no longer wrap.
