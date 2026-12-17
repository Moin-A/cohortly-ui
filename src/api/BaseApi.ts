// The one place that talks HTTP to the Rails backend. Every API module
// extends BaseApi and only describes its own endpoints; base URL, JSON,
// authentication and errors are handled here.
//
// Authentication: Rails returns a short-lived access token (JWT), kept only in
// memory below and sent as "Authorization: Bearer ...". The long-lived
// refresh token is an HttpOnly cookie that JavaScript never sees; the browser
// sends it to /api/session/refresh, which hands out a new access token. That
// happens on page load (memory starts empty), a minute before the access
// token expires, and once more if a request still comes back 401.

// Empty in development: Vite proxies the backend paths to Rails
// (vite.config.ts), keeping one origin. In production, the backend's address
// (e.g. https://api.cohortly.co.in), or empty if it shares the UI's origin.
export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

const REFRESH_PATH = '/api/session/refresh'
const REFRESH_EARLY_MS = 60_000

type Query = Record<string, string | number | boolean | undefined>

export interface User {
  id: number
  email: string
  name: string | null
  // null for an account that is neither.
  role: 'teacher' | 'student' | null
}

export interface TokenResponse {
  access_token: string
  expires_in: number
  user: User
}

export interface RequestOptions {
  body?: unknown
  query?: Query
  signal?: AbortSignal
  // false for the endpoints that sign in (they hand out the token).
  auth?: boolean
}

export class ApiError extends Error {
  readonly status: number
  readonly details: unknown

  constructor(status: number, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

// Module-private: not on window, not in localStorage.
let accessToken: string | null = null
let expiresAt = 0
let refreshing: Promise<User | null> | null = null
const signedOutListeners = new Set<() => void>()

// The JWT's own expiry (exp claim). Read, not verified: only Rails verifies.
function tokenExpiry(token: string): number {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload)).exp * 1000
  } catch {
    return 0
  }
}

export abstract class BaseApi {
  // Full URL of a backend path, for things the browser loads itself (images).
  static url(path: string, query?: Query): string {
    const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
    const params = Object.entries(query ?? {}).filter(([, value]) => value !== undefined)
    return params.length ? `${url}?${new URLSearchParams(params.map(([k, v]) => [k, String(v)]))}` : url
  }

  // Called when the session can't be renewed (signed out elsewhere, refresh
  // token expired): show the sign-in screen. Returns an unsubscribe function.
  static onSignedOut(listener: () => void): () => void {
    signedOutListeners.add(listener)
    return () => signedOutListeners.delete(listener)
  }

  static get signedIn(): boolean {
    return accessToken !== null
  }

  // The access token, renewed first if it's about to expire; null when signed
  // out. For connections that can't go through authFetch (Action Cable).
  static async freshAccessToken(): Promise<string | null> {
    if (!accessToken || Date.now() > expiresAt - REFRESH_EARLY_MS) await BaseApi.refreshSession()
    return accessToken
  }

  // Stores a token response from sign-in, sign-up or refresh.
  protected static startSession({ access_token }: TokenResponse) {
    accessToken = access_token
    expiresAt = tokenExpiry(access_token)
  }

  protected static endSession() {
    accessToken = null
    expiresAt = 0
  }

  // Trades the refresh cookie for a new access token. Requests that need one
  // at the same moment share a single refresh, so the rotating refresh token
  // is only spent once.
  protected static refreshSession(): Promise<User | null> {
    refreshing ??= (async () => {
      try {
        const response = await fetch(BaseApi.url(REFRESH_PATH), {
          method: 'POST',
          headers: { Accept: 'application/json' },
          credentials: 'include',
        })
        if (!response.ok) {
          const hadSession = accessToken !== null
          BaseApi.endSession()
          if (hadSession) signedOutListeners.forEach((listener) => listener())
          return null
        }
        const tokens = (await response.json()) as TokenResponse
        BaseApi.startSession(tokens)
        return tokens.user
      } finally {
        refreshing = null
      }
    })()
    return refreshing
  }

  protected get<T>(path: string, options?: Omit<RequestOptions, 'body'>) {
    return this.request<T>('GET', path, options)
  }

  protected post<T>(path: string, options?: RequestOptions) {
    return this.request<T>('POST', path, options)
  }

  protected put<T>(path: string, options?: RequestOptions) {
    return this.request<T>('PUT', path, options)
  }

  protected patch<T>(path: string, options?: RequestOptions) {
    return this.request<T>('PATCH', path, options)
  }

  protected delete<T>(path: string, options?: RequestOptions) {
    return this.request<T>('DELETE', path, options)
  }

  // fetch() with the access token attached: renews it a minute early, and
  // once more after a 401. Also used by the GraphQL client (src/graphql).
  static async authFetch(input: string, init: RequestInit = {}): Promise<Response> {
    if (accessToken && Date.now() > expiresAt - REFRESH_EARLY_MS) await BaseApi.refreshSession()

    const send = () => {
      const headers = new Headers(init.headers)
      if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
      return fetch(input, { ...init, headers, credentials: 'include' })
    }

    const response = await send()
    // Expired after all (e.g. the laptop slept): renew once and retry.
    if (response.status === 401 && (await BaseApi.refreshSession())) return send()
    return response
  }

  private async request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
    const { body, query, signal, auth = true } = options
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    const init: RequestInit = {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include', // the refresh cookie, for /api/session only
      signal,
    }

    const url = BaseApi.url(path, query)
    const response = auth ? await BaseApi.authFetch(url, init) : await fetch(url, init)

    const data = await this.parse(response)
    if (!response.ok) {
      const message = (data as { error?: string } | null)?.error ?? `${method} ${path} failed with ${response.status}`
      throw new ApiError(response.status, message, data)
    }
    return data as T
  }

  private async parse(response: Response): Promise<unknown> {
    if (response.status === 204) return null
    const type = response.headers.get('Content-Type') ?? ''
    return type.includes('application/json') ? response.json() : response.text()
  }
}
