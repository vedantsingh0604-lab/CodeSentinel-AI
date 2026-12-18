
import { useState } from 'react'
import axios from 'axios'
import { AlertCircle } from 'lucide-react'

import Header from '../components/Header'
import CodeEditor from '../components/CodeEditor'
import ScoreCard from '../components/ScoreCard'
import ReviewResults from '../components/ReviewResults'
import SeverityChart from '../components/SeverityChart'
import CodeComparison from '../components/CodeComparison'
import ExportReport from '../components/ExportReport'

import { reviewCode } from '../services/api'

import type {
  CodeReviewResponse,
} from '../types/review'

const initialCode = `import math

def divide(a, b):
    return a / b

print(divide(10, 0))
`

export default function Dashboard() {
  const [code, setCode] = useState(initialCode)

  const [language, setLanguage] =
    useState('python')

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const [result, setResult] =
    useState<CodeReviewResponse | null>(null)

  async function handleAnalyze() {
    if (!code.trim() || loading) return

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await reviewCode({
        code,
        language,
      })

      setResult(response)

    } catch (err) {

      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail

        setError(
          typeof detail === 'string'
            ? detail
            : err.message
        )
      } else {
        setError('An unexpected error occurred.')
      }

    } finally {
      setLoading(false)
    }
  }

  const lineCount = code
    ? code.split('\n').length
    : 0

  return (
    <div className="min-h-screen bg-workspace text-foreground">

      <Header />

      <main className="mx-auto max-w-[1600px] space-y-5 px-4 py-5 sm:px-6 lg:px-8">

        {/* Workspace status */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline pb-3">

          <div className="flex items-center gap-3">

            <span className="section-label">
              Analysis workspace
            </span>

            <span className="h-3 w-px bg-outline" />

            <span className="font-mono text-xs text-muted">
              {language}
            </span>

          </div>

          <div className="flex items-center gap-2 text-xs">

            <span
              className={`h-1.5 w-1.5 rounded-full ${
                loading
                  ? 'bg-warning animate-pulse'
                  : error
                    ? 'bg-danger'
                    : result
                      ? 'bg-success'
                      : 'bg-muted'
              }`}
            />

            <span
              role="status"
              className="text-muted"
            >
              {loading
                ? 'Analysis running'
                : error
                  ? 'Analysis failed'
                  : result
                    ? 'Analysis complete'
                    : 'Ready for input'}
            </span>

          </div>

        </div>

        {/* Analysis overview */}

        {result && (

          <section className="space-y-3">

            <h3 className="section-label">
              Overview
            </h3>

            <ScoreCard result={result} />

          </section>

        )}

        {/* Error handling */}

        {error && (

          <div
            role="alert"
            className="flex items-start gap-3 rounded-md border border-danger/30 bg-danger/5 p-4"
          >

            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-danger"
              strokeWidth={1.8}
            />

            <div>

              <p className="text-sm font-medium text-danger">
                Analysis failed
              </p>

              <p className="mt-1 text-xs leading-relaxed text-muted">
                {error}
              </p>

            </div>

          </div>

        )}

        {/* Editor and findings */}

        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">

          {/* Source editor */}

          <section className="min-w-0 space-y-3">

            <div className="flex items-center justify-between">

              <h3 className="section-label">
                Source
              </h3>

              <span className="font-mono text-[11px] text-muted">
                {lineCount} lines
              </span>

            </div>

            <CodeEditor
              issues={result?.issues ?? []}
              code={code}
              language={language}
              loading={loading}
              onCodeChange={(value) => {
                if (loading) return

                setCode(value)
                setResult(null)
                setError('')
              }}
              onLanguageChange={(value) => {
                if (loading) return

                setLanguage(value)
                setResult(null)
                setError('')
              }}
              onAnalyze={handleAnalyze}
            />

          </section>

          {/* Review findings */}

          <section className="min-w-0 space-y-3">

            <div className="flex items-center justify-between">

              <h3 className="section-label">
                Findings
              </h3>

              <span className="font-mono text-[11px] text-muted">
                {result
                  ? `${result.issues.length} issues`
                  : 'Awaiting analysis'}
              </span>

            </div>

            <ReviewResults
              result={result}
              loading={loading}
              language={language}
            />

          </section>

        </div>

        {/* Additional analysis */}

        {result && (

          <div className="space-y-5">

            <section className="space-y-3">

              <div className="border-b border-outline pb-3">

                <h3 className="section-label">
                  Issue distribution
                </h3>

              </div>

              <SeverityChart
                issues={result.issues}
              />

            </section>

            {/* Proposed changes */}

            {result.improved_code && (

              <section className="space-y-3">

                <div className="border-b border-outline pb-3">

                  <h3 className="section-label">
                    Proposed changes
                  </h3>

                </div>

                <CodeComparison
                  originalCode={code}
                  improvedCode={result.improved_code}
                  language={language}
                />

                <p className="text-xs leading-relaxed text-muted">
                  Generated changes are suggestions.
                  Review and test them before applying
                  them to your source code.
                </p>

              </section>

            )}

            {/* Export */}

            <section className="space-y-3">

              <div className="border-b border-outline pb-3">

                <h3 className="section-label">
                  Report
                </h3>

              </div>

              <ExportReport
                result={result}
                language={language}
              />

            </section>

          </div>

        )}

        {/* Workspace footer */}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-outline py-4">

          <div className="flex items-center gap-3">

            <span className="font-mono text-[11px] text-muted">
              codesentinel
            </span>

            <span className="text-subtle">
              /
            </span>

            <span className="text-[11px] text-muted">
              Local workspace
            </span>

          </div>

          <span className="font-mono text-[11px] text-muted">
            Qwen · Ruff · Bandit
          </span>

        </footer>

      </main>

    </div>
  )
}
