import { BaseApi } from '../BaseApi'

export interface SearchResult {
  answer: string
}

// Questions about one class recording (Api::TranscriptSearchesController).
export class SearchApi extends BaseApi {
  ask(recordingId: string, query: string) {
    return this.post<SearchResult>(`/api/media_files/${recordingId}/transcript_search`, { body: { query } })
  }
}
