// The one place that talks HTTP to the Rails backend. Every API module
// extends BaseApi and only describes its own endpoints; base URL, JSON,
// cookies, the CSRF header and errors are handled here.

// Empty in development: Vite proxies /api, /cable and the backend's assets to
// Rails (vite.config.ts), keeping one origin. In production it's
// https://www.cohortly.co.in, or empty again if the UI is served there too.
export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

type Query = Record<string, string | number | boolean | undefined>

export interface RequestOptions {
  body?: unknown
  query?: Query
  signal?: AbortSignal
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

export abstract class BaseApi {
  // Rails rejects POST/PATCH/DELETE without this token. Set it once signed in
  // (the auth endpoints will return it).
  private static csrfToken: string | null = null

  static setCsrfToken(token: string | null) {
    BaseApi.csrfToken = token
  }

  // Full URL of a backend path, for things the browser loads itself (images).
  static url(path: string, query?: Query): string {
    const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
    const params = Object.entries(query ?? {}).filter(([, value]) => value !== undefined)
    return params.length ? `${url}?${new URLSearchParams(params.map(([k, v]) => [k, String(v)]))}` : url
  }

  protected get<T>(path: string, options?: Omit<RequestOptions, 'body'>) {
    return this.request<T>('GET', path, options)
  }

  protected post<T>(path: string, options?: RequestOptions) {
    return this.request<T>('POST', path, options)
  }

  protected patch<T>(path: string, options?: RequestOptions) {
    return this.request<T>('PATCH', path, options)
  }

  protected delete<T>(path: string, options?: RequestOptions) {
    return this.request<T>('DELETE', path, options)
  }

  private async request<T>(method: string, path: string, { body, query, signal }: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (method !== 'GET' && BaseApi.csrfToken) headers['X-CSRF-Token'] = BaseApi.csrfToken

    const response = await fetch(BaseApi.url(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include', // send the Rails session cookie
      signal,
    })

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
