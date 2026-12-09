import { BaseApi } from '../BaseApi'

interface CableTicket {
  ticket: string
  expires_in: number
}

// Rails' Api::CableTicketsController: swaps the access token for a ticket that
// opens one Action Cable connection (a WebSocket can't send the token).
export class CableApi extends BaseApi {
  async ticket(): Promise<string> {
    return (await this.post<CableTicket>('/api/cable_ticket')).ticket
  }
}
