// The app's one Action Cable connection (WebSocket) to Rails, shared by every
// channel subscription.
//
// It signs in with the same access token as the API. A WebSocket can't send
// "Authorization: Bearer ...", but it can offer subprotocols, so the token
// goes there: "Sec-WebSocket-Protocol: actioncable-v1-json, bearer, <token>"
// (Rails' ApplicationCable::Connection). Unlike a URL, that header isn't
// logged.
import { createConsumer, type Consumer } from '@rails/actioncable'
import { BaseApi } from '.'

// Development: the Vite proxy (same origin). Production: Rails directly,
// since Vercel's rewrites don't carry WebSockets. VITE_CABLE_URL overrides it.
const CABLE_URL: string = import.meta.env.VITE_CABLE_URL || (import.meta.env.PROD ? 'wss://www.cohortly.co.in/cable' : '/cable')
const BEARER_PROTOCOL = 'bearer'

let consumer: Consumer | null = null

// Puts the current access token in the subprotocols the next connection
// offers. False when signed out.
async function offerCurrentToken(target: Consumer): Promise<boolean> {
  const token = await BaseApi.freshAccessToken()
  // Replaced, not added to (addSubProtocol appends), so old tokens don't pile up.
  ;(target as unknown as { subprotocols: string[] }).subprotocols = token ? [BEARER_PROTOCOL, token] : []
  return token !== null
}

async function cable(): Promise<Consumer> {
  if (!consumer) {
    consumer = createConsumer(CABLE_URL)
    await offerCurrentToken(consumer)
  }
  return consumer
}

// Called when the connection drops. Renews the token in time for Action
// Cable's automatic reconnect. If Rails refused the token (it had expired,
// e.g. after the laptop slept), Action Cable won't retry by itself, so
// reconnect here with the new one.
function onDisconnected(willAttemptReconnect: boolean) {
  const current = consumer
  if (!current) return
  offerCurrentToken(current)
    .then((signedIn) => {
      if (signedIn && !willAttemptReconnect) current.connect()
    })
    .catch(() => {
      // Rails unreachable: Action Cable keeps retrying if it can.
    })
}

// Subscribes to a channel; returns a function that unsubscribes.
export async function subscribe<Event>(
  params: { channel: string } & Record<string, unknown>,
  onEvent: (event: Event) => void,
  // Each time it connects, the first included. Events sent while
  // disconnected are gone, so load the current state here.
  onConnected?: () => void,
): Promise<() => void> {
  const subscription = (await cable()).subscriptions.create(params, {
    connected: () => onConnected?.(),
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
