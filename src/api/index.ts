// One import for the whole backend: api.health.isUp(), api.recordings.start(...).
// To add an area, write a class in modules/ that extends BaseApi and list it here.
import { AuthApi } from './modules/AuthApi'
import { CohortsApi } from './modules/CohortsApi'
import { HealthApi } from './modules/HealthApi'
import { LiveApi } from './modules/LiveApi'
import { RecordingsApi } from './modules/RecordingsApi'
import { SearchApi } from './modules/SearchApi'

export const api = {
  auth: new AuthApi(),
  cohorts: new CohortsApi(),
  health: new HealthApi(),
  live: new LiveApi(),
  recordings: new RecordingsApi(),
  search: new SearchApi(),
}

export { API_BASE_URL, ApiError, BaseApi } from './BaseApi'
export type { User } from './BaseApi'
export { COHORT_IMAGE_MAX_BYTES, COHORT_IMAGE_TYPES } from './modules/CohortsApi'
export type { SignUpParams, SignUpRole } from './modules/AuthApi'
export type { SearchResult } from './modules/SearchApi'
