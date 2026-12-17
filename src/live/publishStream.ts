// Sends a camera and microphone to a live class: a WebRTC connection from
// this browser to Cloudflare, set up through Rails (which holds Cloudflare's
// key). Resolves when the class is live; the video itself flows once the
// connection's state becomes "connected".
import { api } from '../api'

const ICE_SERVERS = [{ urls: 'stun:stun.cloudflare.com:3478' }]

export async function publishStream(liveSessionId: string | number, stream: MediaStream) {
  const connection = new RTCPeerConnection({ iceServers: ICE_SERVERS, bundlePolicy: 'max-bundle' })
  try {
    const sending = stream.getTracks().map((track) => ({
      kind: track.kind, // "audio" or "video": also the track's name
      transceiver: connection.addTransceiver(track, { direction: 'sendonly' }),
    }))
    const offer = await connection.createOffer()
    await connection.setLocalDescription(offer) // gives each track its mid

    await api.live.connect(liveSessionId)
    const { sdp, ...liveSession } = await api.live.publish(
      liveSessionId,
      offer.sdp ?? '',
      sending.map(({ kind, transceiver }) => ({ mid: transceiver.mid ?? '', track_name: kind })),
    )
    await connection.setRemoteDescription({ type: 'answer', sdp })
    return { connection, liveSession }
  } catch (error) {
    connection.close()
    throw error
  }
}
