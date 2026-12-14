
import { useState } from 'react'
import axios from 'axios'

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

  return (
    <div className="min-h-screen bg-[#090e19]">

      <Header />

      <main className="mx-auto max-w-[1600px] space-y-6 p-6">

        <div>

          <h2 className="text-3xl font-bold text-white">
            Code Review Dashboard
          </h2>

          <p className="mt-2 text-slate-400">
            Detect bugs, security vulnerabilities
            and improve your code with AI.
          </p>

        </div>

        <ScoreCard result={result} />

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

          <CodeEditor
            issues={result?.issues ?? []}
            code={code}
            language={language}
            loading={loading}
            onCodeChange={(value) => {
              setCode(value)
              setResult(null)
              setError('')
            }}
            onLanguageChange={(value) => {
              setLanguage(value)
              setResult(null)
              setError('')
            }}
            onAnalyze={handleAnalyze}
          />

          <ReviewResults
            result={result}
            loading={loading}
            language={language}
          />

        </div>

        {result && (
          <>

            <SeverityChart
              issues={result.issues}
            />

            {result.improved_code && (
              <CodeComparison
                originalCode={code}
                improvedCode={result.improved_code}
                language={language}
              />
            )}

            <ExportReport
              result={result}
              language={language}
            />

          </>
        )}

        <footer className="py-4 text-center text-xs text-slate-500">
          CodeSentinel AI — Hybrid AI Code Analysis Platform
        </footer>

      </main>

    </div>
  )
}
