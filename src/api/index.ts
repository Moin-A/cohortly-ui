// One import for the whole backend: api.health.isUp(), api.recordings.start(...).
// To add an area, write a class in modules/ that extends BaseApi and list it here.
import { AuthApi } from './modules/AuthApi'
import { CableApi } from './modules/CableApi'
import { HealthApi } from './modules/HealthApi'
import { RecordingsApi } from './modules/RecordingsApi'
import { SearchApi } from './modules/SearchApi'

export const api = {
  auth: new AuthApi(),
  cable: new CableApi(),
  health: new HealthApi(),
  recordings: new RecordingsApi(),
  search: new SearchApi(),
}

export { API_BASE_URL, ApiError, BaseApi } from './BaseApi'
export type { User } from './BaseApi'
export type { SignUpParams, SignUpRole } from './modules/AuthApi'
export type { SearchResult } from './modules/SearchApi'
