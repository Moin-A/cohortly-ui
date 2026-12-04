# cohortly-ui

The Cohortly frontend: a React single-page app (Vite + TypeScript). The Rails
API lives in the [cohortly](https://github.com/Moin-A/cohortly) repo.

## Development

```
npm install
npm run dev        # http://localhost:5173
```

Run Rails alongside it on port 3000. Vite forwards `/api` and `/cable`
(Action Cable) to it, so the app and the API share one origin, as in production.

## Build

```
npm run build      # static files in dist/
```

In production the files in `dist/` are served at https://www.cohortly.co.in,
with `/api` and `/cable` routed to Rails.
