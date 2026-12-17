import { BaseApi } from '../BaseApi'

// Recording a live class (Api::RecordingsController). The video goes straight
// to storage, in parts; Rails opens the upload, signs each part's URL, and
// joins them at the end.
export class RecordingsApi extends BaseApi {
  start(liveSessionId: string | number, contentType: string) {
    return this.post<{ id: number }>(`/api/live_sessions/${liveSessionId}/recordings`, { body: { content_type: contentType } })
  }

  signPart(id: number, partNumber: number) {
    return this.post<{ url: string }>(`/api/recordings/${id}/parts`, { body: { part_number: partNumber } })
  }

  complete(id: number) {
    return this.post<null>(`/api/recordings/${id}/complete`)
  }
}
