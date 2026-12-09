// The app's one Action Cable connection (WebSocket) to Rails, shared by every
// channel subscription.
//
// A WebSocket can't carry "Authorization: Bearer ...", so the connection URL
// carries a ticket instead: /cable?ticket=... A ticket is fetched with the
// access token (api.cable.ticket()) and lasts about a minute, so a fresh one is
// fetched before the first connection and again whenever the connection drops.
import { createConsumer, type Consumer } from '@rails/actioncable'
import { api, BaseApi } from '.'

// Development: the Vite proxy (same origin). Production: Rails directly
// (wss://www.cohortly.co.in/cable), since Vercel's rewrites don't carry
// WebSockets. Set VITE_CABLE_URL in Vercel's environment variables.
const CABLE_URL: string = import.meta.env.VITE_CABLE_URL || '/cable'

let ticket = ''
let consumer: Consumer | null = null
let opening: Promise<Consumer> | null = null

async function refreshTicket(): Promise<void> {
  ticket = await api.cable.ticket()
}

function cable(): Promise<Consumer> {
  if (consumer) return Promise.resolve(consumer)
  opening ??= refreshTicket()
    .then(() => {
      // A function, so every (re)connect reads the latest ticket.
      consumer = createConsumer(() => `${CABLE_URL}?ticket=${encodeURIComponent(ticket)}`)
      return consumer
    })
    .finally(() => {
      opening = null
    })
  return opening
}

// Called when the connection drops. Fetches a new ticket in time for the
// automatic reconnect. If Rails refused the old ticket (expired), Action Cable
// won't retry by itself, so reconnect here once the new ticket is in.
function onDisconnected(willAttemptReconnect: boolean) {
  refreshTicket()
    .then(() => {
      if (!willAttemptReconnect) consumer?.connect()
    })
    .catch(() => {
      // Signed out, or Rails is down: stay disconnected.
    })
}

// Subscribes to a channel; returns a function that unsubscribes.
export async function subscribe<Event>(
  params: { channel: string } & Record<string, unknown>,
  onEvent: (event: Event) => void,
): Promise<() => void> {
  const subscription = (await cable()).subscriptions.create(params, {
    received: (event: Event) => onEvent(event),
    disconnected: ({ willAttemptReconnect }: { willAttemptReconnect: boolean }) =>
      onDisconnected(willAttemptReconnect),
  })
  return () => subscription.unsubscribe()
}

// Closes the connection, e.g. on sign-out.
export function disconnectCable() {
  consumer?.disconnect()
  consumer = null
}

BaseApi.onSignedOut(disconnectCable)
