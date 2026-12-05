import { BaseApi, type TokenResponse, type User } from '../BaseApi'

export interface SignUpParams {
  name?: string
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

  async signUp({ name, email, password, passwordConfirmation }: SignUpParams): Promise<User> {
    const body = { name, email, password, password_confirmation: passwordConfirmation }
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
