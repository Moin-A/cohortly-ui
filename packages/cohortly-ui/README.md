# @cohortly/ui 0.2.0

```bash
npm install ./cohortly-ui lucide-react
```

```jsx
import '@cohortly/ui/styles.css';            // once, at the app entry
import { Logo, Button, TopNav } from '@cohortly/ui';
```

- `examples/AuthPage.jsx` (+ `AuthPage.css`): log in / sign up / invite-link sign-up / password reset. Copy it into your app and wire the submit handlers.
- The logo is inlined in `Logo` / `LogoMark`; `assets/` has the SVG files for favicons and anywhere else.
- Components that hold state need `'use client'` under the Next.js App Router.

0.2.0: new logo mark with more overlap; tags, badges and tabs no longer wrap or drop spaces.
