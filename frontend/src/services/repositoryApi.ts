
import axios from 'axios'

import type {
  RepositoryReviewRequest,
  RepositoryReviewResponse,
} from '../types/repository'

const API_BASE_URL = 'http://127.0.0.1:8000/api'

export async function reviewRepository(
  request: RepositoryReviewRequest
): Promise<RepositoryReviewResponse> {
  const response = await axios.post<RepositoryReviewResponse>(
    `${API_BASE_URL}/repository/review`,
    request,
    {
      timeout: 0,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  )

  return response.data
}
