import { BaseApi } from '../BaseApi'

// Rails' built-in health check: 200 when the app booted.
export class HealthApi extends BaseApi {
  async isUp(signal?: AbortSignal): Promise<boolean> {
    try {
      await this.get('/up', { signal })
      return true
    } catch {
      return false
    }
  }
}
