import { BaseApi } from '../BaseApi'

export interface SearchResult {
  answer: string
}

// Question answering over one video's transcript (embeddings service, routed
// by Traefik straight to FastAPI).
export class SearchApi extends BaseApi {
  ask(mediaFileId: number, query: string) {
    return this.post<SearchResult>(`/media_files/${mediaFileId}/search`, { body: { query } })
  }
}
