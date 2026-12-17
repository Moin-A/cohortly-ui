// Receives a live class's video and sound from Cloudflare, set up through
// Rails. The reverse of publishStream: here Cloudflare offers and this
// browser answers. The stream's tracks start arriving once the connection's
// state becomes "connected".
import { api } from '../api'
import { ICE_SERVERS } from './iceServers'

export async function watchStream(liveSessionId: string | number) {
  const connection = new RTCPeerConnection({ iceServers: ICE_SERVERS, bundlePolicy: 'max-bundle' })
  const stream = new MediaStream()
  connection.addEventListener('track', ({ track }) => stream.addTrack(track))
  try {
    const { sdp } = await api.live.watch(liveSessionId)
    await connection.setRemoteDescription({ type: 'offer', sdp })
    const answer = await connection.createAnswer()
    await connection.setLocalDescription(answer)
    await api.live.acceptWatch(liveSessionId, answer.sdp ?? '')
    return { connection, stream }
  } catch (error) {
    connection.close()
    throw error
  }
}
