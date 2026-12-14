
export type Severity =
  | 'critical'
  | 'high'
  | 'medium'
  | 'low'

export interface Issue {
  line: number
  severity: Severity
  category: string
  description: string
  suggestion: string
}

export interface CodeReviewRequest {
  code: string
  language: string
}

export interface CodeReviewResponse {
  quality_score: number
  summary: string
  issues: Issue[]
  improved_code: string
}
