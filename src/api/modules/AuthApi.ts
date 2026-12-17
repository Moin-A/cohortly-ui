import { BaseApi, type TokenResponse, type User } from '../BaseApi'

// "Joining as" on the sign-up form: Rails makes a Teacher or a Student.
export type SignUpRole = 'teach' | 'learn'

export interface SignUpParams {
  name?: string
  role: SignUpRole
  email: string
  password: string
  passwordConfirmation: string
}

// Sign-up, sign-in and sign-out (Rails Api::SessionsController and
// Api::UsersController). Tokens are stored by BaseApi.
export class AuthApi extends BaseApi {
  // On page load: uses the refresh cookie, if any, to sign back in. Returns
  // the user, or null if the sign-in screen should be shown.
  restore(): Promise<User | null> {
    return BaseApi.refreshSession()
  }

  async signIn(email: string, password: string): Promise<User> {
    return this.start(await this.post<TokenResponse>('/api/session', { body: { email, password }, auth: false }))
  }

  // With the one-time code from a Rails page (joining a cohort).
  async exchange(token: string): Promise<User> {
    return this.start(await this.post<TokenResponse>('/api/session/exchange', { body: { token }, auth: false }))
  }

  async signUp({ name, role, email, password, passwordConfirmation }: SignUpParams): Promise<User> {
    const body = { name, role, email, password, password_confirmation: passwordConfirmation }
    return this.start(await this.post<TokenResponse>('/api/users', { body, auth: false }))
  }

  async signOut(): Promise<void> {
    try {
      await this.delete<null>('/api/session', { auth: false })
    } finally {
      BaseApi.endSession()
    }
  }

  private start(tokens: TokenResponse): User {
    BaseApi.startSession(tokens)
    return tokens.user
  }
}
