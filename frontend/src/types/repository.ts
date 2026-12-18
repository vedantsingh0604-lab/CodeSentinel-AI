
export interface RepositoryReviewRequest {
  repository_url: string
  max_files: number
}

export interface RepositoryIssue {
  line: number
  severity: string
  category: string
  description: string
  suggestion: string
}

export interface FileReviewResult {
  path: string
  language: string
  size: number
  quality_score: number | null
  total_issues: number
  security_risks: number
  high_risk_issues: number
  issues: RepositoryIssue[]
  summary: string
  improved_code: string
  status: 'completed' | 'failed'
  error: string | null
}

export interface SeverityDistribution {
  critical: number
  high: number
  medium: number
  low: number
}

export interface RepositoryReviewResponse {
  repository: string
  description: string | null
  url: string
  branch: string
  commit_sha: string
  stars: number
  forks: number
  total_eligible_files: number
  files_fetched: number
  files_analyzed: number
  files_failed: number
  tree_truncated: boolean
  quality_score: number | null
  total_issues: number
  security_risks: number
  high_risk_issues: number
  languages: Record<string, number>
  severity_distribution: SeverityDistribution
  files: FileReviewResult[]
}
