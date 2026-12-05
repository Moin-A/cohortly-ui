import { BaseApi } from '../BaseApi'

// Browser recordings (RecordingsController): open an S3 multipart upload,
// sign each part, then complete or cancel it.
export class RecordingsApi extends BaseApi {
  start(contentType: string) {
    return this.post<{ id: number }>('/recordings', { body: { content_type: contentType } })
  }

  signPart(id: number, partNumber: number) {
    return this.post<{ url: string }>(`/recordings/${id}/parts`, { body: { part_number: partNumber } })
  }

  complete(id: number) {
    return this.post<{ url: string }>(`/recordings/${id}/complete`)
  }

  cancel(id: number) {
    return this.delete<null>(`/recordings/${id}`)
  }
}
