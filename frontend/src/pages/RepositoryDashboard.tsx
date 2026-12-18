
import { useState, useEffect } from 'react'
import axios from 'axios'

import {
  GitBranch,
  AlertCircle,
  Loader2,
  Clock,
  FolderCode,
  CheckCircle2,
  Cpu,
} from 'lucide-react'

import RepositoryInput from '../components/RepositoryInput'
import RepositoryStats from '../components/RepositoryStats'
import RepositoryCharts from '../components/RepositoryCharts'
import RepositoryFileReports from '../components/RepositoryFileReports'

import type {
  RepositoryReviewResponse,
} from '../types/repository'

export default function RepositoryDashboard() {

  const [result, setResult] =
    useState<RepositoryReviewResponse | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [elapsedTime, setElapsedTime] = useState(0)

  const [requestedFiles, setRequestedFiles] =
    useState(2)

  /* Analysis timer */

  useEffect(() => {
    if (!loading) return

    const startedAt = Date.now()

    const timer = window.setInterval(() => {
      setElapsedTime(
        Math.floor((Date.now() - startedAt) / 1000)
      )
    }, 1000)

    return () => window.clearInterval(timer)
  }, [loading])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    return `${minutes}:${String(
      remainingSeconds
    ).padStart(2, '0')}`
  }

  /* Repository analysis */

  const handleAnalyze = async (
    url: string,
    maxFiles: number
  ) => {
    if (loading) return

    setLoading(true)
    setError('')
    setResult(null)
    setElapsedTime(0)
    setRequestedFiles(maxFiles)

    try {

      const response =
        await axios.post<RepositoryReviewResponse>(
          'http://127.0.0.1:8000/api/repository/review',
          {
            repository_url: url,
            max_files: maxFiles,
          },
          {
            timeout: 0,
          }
        )

      setResult(response.data)

    } catch (err: unknown) {

      if (axios.isAxiosError(err)) {

        const detail = err.response?.data?.detail

        if (typeof detail === 'string') {
          setError(detail)

        } else if (err.code === 'ERR_NETWORK') {

          setError(
            'Unable to connect to the backend. Make sure FastAPI is running on port 8000.'
          )

        } else {

          setError(
            'Repository analysis failed. Please try again.'
          )

        }

      } else {

        setError(
          'An unexpected error occurred during analysis.'
        )

      }

    } finally {

      setLoading(false)

    }
  }

  const analysisStatus = loading
    ? 'Analysis running'
    : error
      ? 'Analysis failed'
      : result
        ? result.files_analyzed === 0
          ? 'No files analyzed'
          : result.files_failed > 0
            ? 'Partially completed'
            : 'Analysis complete'
        : 'Ready for input'

  const statusColor = loading
    ? 'bg-warning animate-pulse'
    : error || (result && result.files_analyzed === 0)
      ? 'bg-danger'
      : result
        ? result.files_failed > 0
          ? 'bg-warning'
          : 'bg-success'
        : 'bg-muted'

  return (
    <div className="min-h-screen bg-workspace text-foreground">

      {/* Page heading */}

      <section className="border-b border-outline">

        <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div className="space-y-2">

              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Repository review
              </h2>

              <p className="max-w-2xl text-[13px] leading-relaxed text-muted">
                Inspect source files from a public GitHub
                repository for potential bugs, security
                risks and code quality issues.
              </p>

            </div>

            <div className="flex items-center gap-2 rounded-md border border-outline bg-panel px-3 py-2">

              <Cpu
                className="h-4 w-4 text-accent"
                strokeWidth={1.7}
              />

              <span className="text-xs text-muted">
                Local engine
              </span>

            </div>

          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px]">

            <span className="text-subtle">
              SOURCE
            </span>

            <span className="text-foreground">
              GitHub
            </span>

            <span className="text-subtle">
              /
            </span>

            <span className="text-foreground">
              Public repositories
            </span>

          </div>

        </div>

      </section>

      <main className="mx-auto max-w-[1600px] space-y-5 px-4 py-5 sm:px-6 lg:px-8">

        {/* Workspace status */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline pb-3">

          <div className="flex items-center gap-3">

            <span className="section-label">
              Repository workspace
            </span>

            <span className="h-3 w-px bg-outline" />

            <GitBranch
              className="h-3.5 w-3.5 text-muted"
              strokeWidth={1.6}
            />

          </div>

          <div className="flex items-center gap-2">

            <span
              className={`h-1.5 w-1.5 rounded-full ${statusColor}`}
            />

            <span
              role="status"
              className="text-xs text-muted"
            >
              {analysisStatus}
            </span>

          </div>

        </div>

        {/* Repository configuration */}

        <RepositoryInput
          onAnalyze={handleAnalyze}
          loading={loading}
        />

        {/* Error handling */}

        {error && (

          <div
            role="alert"
            className="flex items-start gap-3 rounded-md border border-danger/30 bg-danger/5 p-4"
          >

            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-danger"
              strokeWidth={1.7}
            />

            <div>

              <h3 className="text-sm font-medium text-danger">
                Analysis failed
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-muted">
                {error}
              </p>

            </div>

          </div>

        )}

        {/* Loading state */}

        {loading && (

          <section
            aria-busy="true"
            className="workspace-panel overflow-hidden"
          >

            <div className="flex items-center justify-between border-b border-outline px-4 py-3">

              <h3 className="text-xs font-medium text-foreground">
                Analysis in progress
              </h3>

              <span className="font-mono text-[11px] text-warning">
                Running
              </span>

            </div>

            <div className="flex min-h-[260px] flex-col items-center justify-center px-6 py-8 text-center">

              <Loader2
                className="mb-4 h-7 w-7 animate-spin text-accent"
                strokeWidth={1.5}
              />

              <p className="text-sm font-medium text-foreground">
                Inspecting repository
              </p>

              <p className="mt-2 max-w-md text-xs leading-relaxed text-muted">
                Retrieving source files and performing
                analysis on up to {requestedFiles} files.
              </p>

              {/* Elapsed time */}

              <div className="mt-5 flex items-center gap-2">

                <Clock
                  className="h-4 w-4 text-muted"
                  strokeWidth={1.6}
                />

                <span className="font-mono text-xl text-foreground">
                  {formatTime(elapsedTime)}
                </span>

              </div>

              <p className="mt-1 text-[10px] text-muted">
                Elapsed time
              </p>

              {/* Indeterminate progress */}

              <div className="mt-5 h-1 w-full max-w-xs overflow-hidden rounded-full bg-outline">

                <div className="h-full w-1/2 animate-pulse rounded-full bg-accent" />

              </div>

              <p className="mt-4 text-[11px] text-muted">
                Keep the application open while
                local inference is running.
              </p>

            </div>

          </section>

        )}

        {/* Initial empty state */}

        {!loading && !result && !error && (

          <section className="workspace-panel overflow-hidden">

            <div className="flex items-center justify-between border-b border-outline px-4 py-3">

              <h3 className="text-xs font-medium text-foreground">
                Repository findings
              </h3>

              <span className="font-mono text-[11px] text-muted">
                Idle
              </span>

            </div>

            <div className="flex min-h-[260px] flex-col items-center justify-center px-6 py-8 text-center">

              <FolderCode
                className="mb-4 h-9 w-9 text-subtle"
                strokeWidth={1.3}
              />

              <p className="text-sm font-medium text-foreground">
                No repository inspected
              </p>

              <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted">
                Enter a public GitHub repository URL
                and select a file limit to begin.
              </p>

            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline bg-workspace px-4 py-3">

              <span className="text-[11px] text-muted">
                Supported source files
              </span>

              <span className="font-mono text-[10px] text-muted">
                PY / JS / TS / JAVA / C / CPP / GO / RS
              </span>

            </div>

          </section>

        )}

        {/* Repository analysis results */}

        {!loading && result && (

          <div className="space-y-5">

            {/* Completion status */}

            {result.files_analyzed === 0 ? (

              <div
                role="alert"
                className="flex items-start gap-3 rounded-md border border-danger/30 bg-danger/5 p-3"
              >

                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                  strokeWidth={1.7}
                />

                <div>

                  <p className="text-xs font-medium text-danger">
                    No files successfully analyzed
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    Inspect individual file reports
                    for error details.
                  </p>

                </div>

              </div>

            ) : result.files_failed > 0 ? (

              <div className="flex items-start gap-3 rounded-md border border-warning/30 bg-warning/5 p-3">

                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                  strokeWidth={1.7}
                />

                <div>

                  <p className="text-xs font-medium text-warning">
                    Analysis partially completed
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {result.files_failed} file(s) failed.
                    Results are based on successfully
                    analyzed files.
                  </p>

                </div>

              </div>

            ) : (

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-outline bg-panel px-4 py-3">

                <div className="flex items-center gap-2">

                  <CheckCircle2
                    className="h-4 w-4 text-accent"
                    strokeWidth={1.7}
                  />

                  <span className="text-xs text-foreground">
                    Repository analysis complete
                  </span>

                </div>

                <span className="font-mono text-[11px] text-muted">
                  {result.files_analyzed} file(s) analyzed
                </span>

              </div>

            )}

            {/* Repository overview */}

            <section className="space-y-3">

              <h3 className="section-label">
                Repository overview
              </h3>

              <RepositoryStats result={result} />

            </section>

            {/* Repository charts */}

            <section className="space-y-3">

              <div className="border-b border-outline pb-3">

                <h3 className="section-label">
                  Analysis distribution
                </h3>

              </div>

              <RepositoryCharts result={result} />

            </section>

            {/* Individual file reports */}

            <section className="space-y-3">

              <div className="flex items-center justify-between border-b border-outline pb-3">

                <h3 className="section-label">
                  File reports
                </h3>

                <span className="font-mono text-[11px] text-muted">
                  {result.files.length} files
                </span>

              </div>

              <RepositoryFileReports
                files={result.files}
              />

            </section>

            {/* Analysis limitations */}

            <div className="border-l-2 border-outline pl-3">

              <p className="text-[11px] leading-relaxed text-muted">
                Analysis is limited to selected source
                files. Generated findings may contain
                false positives or miss real issues.
                Review and test all proposed changes
                before applying them.
              </p>

            </div>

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
              Repository workspace
            </span>

          </div>

          <span className="font-mono text-[11px] text-muted">
            GitHub / Local inference
          </span>

        </footer>

      </main>

    </div>
  )
}
