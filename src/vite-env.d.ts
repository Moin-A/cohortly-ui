/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Where the Rails backend is. Empty means the same origin as the UI.
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
