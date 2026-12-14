
import axios from 'axios'

import type {
  CodeReviewRequest,
  CodeReviewResponse,
} from '../types/review'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  timeout: 300000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function reviewCode(
  request: CodeReviewRequest
): Promise<CodeReviewResponse> {
  const response = await api.post<CodeReviewResponse>(
    '/review',
    request
  )

  return response.data
}
