import { ApiError, BaseApi } from '../BaseApi'

// The kinds and size Rails accepts (Globals::COHORT_IMAGE_TYPES / _MAX_BYTES),
// checked here first so the form can say so before uploading.
export const COHORT_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const COHORT_IMAGE_MAX_BYTES = 5 * 1024 * 1024

// Cohort images (Api::CohortImagesController). Creating and reading cohorts
// goes through GraphQL; the image is a file, so it's a REST upload.
export class CohortsApi extends BaseApi {
  async uploadImage(cohortId: string | number, file: File): Promise<{ image_url: string }> {
    const body = new FormData()
    body.append('image', file)
    // No Content-Type header: the browser sets multipart/form-data with its boundary.
    const response = await BaseApi.authFetch(BaseApi.url(`/api/cohorts/${cohortId}/image`), {
      method: 'PUT',
      headers: { Accept: 'application/json' },
      body,
    })
    const data = await response.json().catch(() => null)
    if (!response.ok) {
      const errors = (data as { errors?: { image?: string[] } } | null)?.errors?.image
      const message = errors ? `Image ${errors.join(', ')}` : (data as { error?: string } | null)?.error
      throw new ApiError(response.status, message ?? `Image upload failed with ${response.status}`, data)
    }
    return data as { image_url: string }
  }

  removeImage(cohortId: string | number) {
    return this.delete<null>(`/api/cohorts/${cohortId}/image`)
  }
}
