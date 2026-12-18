
import { useState, useEffect } from 'react'
import Editor from '@monaco-editor/react'

import {
  Copy,
  Check,
  ScanSearch,
  LoaderCircle,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'

import IssueCard from './IssueCard'

import type {
  CodeReviewResponse,
  Severity,
} from '../types/review'

interface Props {
  result: CodeReviewResponse | null
  loading: boolean
  language: string
}

const severityOrder: Record<Severity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

const filters = [
  'all',
  'critical',
  'high',
  'medium',
  'low',
] as const

export default function ReviewResults({
  result,
  loading,
  language,
}: Props) {

  const [filter, setFilter] =
    useState<Severity | 'all'>('all')

  const [copyStatus, setCopyStatus] =
    useState('Copy')

  const [showCode, setShowCode] =
    useState(false)

  useEffect(() => {
    setFilter('all')
    setCopyStatus('Copy')
    setShowCode(false)
  }, [result])

  const issues = result?.issues ?? []

  const filteredIssues = issues
    .filter(
      (issue) =>
        filter === 'all' ||
        issue.severity === filter
    )
    .sort(
      (a, b) =>
        severityOrder[a.severity] -
        severityOrder[b.severity]
    )

  async function copyCode() {
    if (!result) return

    try {
      await navigator.clipboard.writeText(
        result.improved_code
      )

      setCopyStatus('Copied')

    } catch {
      setCopyStatus('Copy failed')
    }
  }

  useEffect(() => {
    if (copyStatus === 'Copy') return

    const timer = window.setTimeout(() => {
      setCopyStatus('Copy')
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [copyStatus])

  return (
    <section className="workspace-panel overflow-hidden">

      {/* Results toolbar */}

      <div className="flex items-center justify-between gap-3 border-b border-outline px-4 py-3">

        <h2 className="text-[13px] font-medium text-foreground">
          Analysis results
        </h2>

        <span className="font-mono text-[11px] text-muted">

          {loading
            ? 'Running'
            : result
              ? `${issues.length} findings`
              : 'Idle'}

        </span>

      </div>

      {/* Loading state */}

      {loading ? (

        <div
          role="status"
          className="flex min-h-[450px] flex-col items-center justify-center px-6 text-center"
        >

          <LoaderCircle
            size={25}
            strokeWidth={1.6}
            className="mb-4 animate-spin text-accent"
          />

          <p className="text-sm font-medium text-foreground">
            Analyzing source code
          </p>

          <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
            Local inference is running.
            Results will appear here when complete.
          </p>

          <div className="mt-5 h-1 w-32 overflow-hidden rounded-full bg-outline">

            <div className="h-full w-1/2 animate-pulse rounded-full bg-accent" />

          </div>

        </div>

      ) : !result ? (

        /* Empty state */

        <div className="flex min-h-[450px] flex-col items-center justify-center px-6 text-center">

          <ScanSearch
            size={30}
            strokeWidth={1.3}
            className="mb-4 text-subtle"
          />

          <p className="text-sm font-medium text-foreground">
            No analysis results
          </p>

          <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
            Enter your source code and run an analysis
            to inspect potential issues.
          </p>

        </div>

      ) : (

        <>

          {/* Summary */}

          <div className="border-b border-outline p-4">

            <h3 className="section-label mb-2">
              Summary
            </h3>

            <p className="text-[13px] leading-relaxed text-foreground">
              {result.summary}
            </p>

          </div>

          {/* Severity filters */}

          <div className="border-b border-outline px-3 py-3">

            <div className="flex flex-wrap items-center gap-1.5">

              {filters.map((severity) => {

                const count =
                  severity === 'all'
                    ? issues.length
                    : issues.filter(
                        (issue) =>
                          issue.severity === severity
                      ).length

                return (

                  <button
                    key={severity}
                    type="button"
                    aria-pressed={filter === severity}
                    onClick={() => setFilter(severity)}
                    className={`flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-[11px] capitalize transition-colors ${
                      filter === severity
                        ? 'border-accent/40 bg-accent-muted text-accent'
                        : 'border-transparent text-muted hover:bg-panel-hover hover:text-foreground'
                    }`}
                  >

                    {severity}

                    <span className="font-mono text-[10px]">
                      {count}
                    </span>

                  </button>

                )

              })}

            </div>

          </div>

          {/* Findings list */}

          <div className="max-h-[550px] overflow-y-auto">

            {filteredIssues.map((issue, index) => (

              <IssueCard
                key={`${issue.line}-${issue.severity}-${index}`}
                issue={issue}
              />

            ))}

            {filteredIssues.length === 0 && (

              <div className="px-4 py-12 text-center">

                <Check
                  size={22}
                  strokeWidth={1.5}
                  className="mx-auto mb-3 text-accent"
                />

                <p className="text-sm text-foreground">

                  {issues.length === 0
                    ? 'No issues reported'
                    : 'No matching findings'}

                </p>

                <p className="mt-1 text-xs text-muted">

                  {issues.length === 0
                    ? 'This analysis returned no findings.'
                    : 'Try selecting another severity.'}

                </p>

              </div>

            )}

          </div>

          {/* Suggested source code */}

          {result.improved_code && (

            <div className="border-t border-outline">

              <div className="flex items-center justify-between gap-3 px-4 py-3">

                <button
                  type="button"
                  aria-expanded={showCode}
                  onClick={() => setShowCode(!showCode)}
                  className="flex items-center gap-2 text-xs font-medium text-foreground hover:text-accent"
                >

                  {showCode ? (
                    <ChevronDown size={15} />
                  ) : (
                    <ChevronRight size={15} />
                  )}

                  Suggested code

                </button>

                <button
                  type="button"
                  onClick={copyCode}
                  className="flex items-center gap-1.5 rounded px-2 py-1 text-[11px] text-muted hover:bg-panel-hover hover:text-foreground"
                >

                  {copyStatus === 'Copied' ? (
                    <Check
                      size={13}
                      className="text-accent"
                    />
                  ) : (
                    <Copy size={13} />
                  )}

                  <span role="status">
                    {copyStatus}
                  </span>

                </button>

              </div>

              {showCode && (

                <div className="border-t border-outline">

                  <Editor
                    height="300px"
                    language={language}
                    value={result.improved_code}
                    theme="codesentinel-graphite"
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      fontSize: 13,
                      fontFamily:
                        '"SF Mono", Menlo, Monaco, Consolas, monospace',
                      lineHeight: 23,
                      automaticLayout: true,
                      wordWrap: 'on',
                      scrollBeyondLastLine: false,
                      padding: {
                        top: 12,
                        bottom: 12,
                      },
                    }}
                  />

                </div>

              )}

              <p className="border-t border-outline px-4 py-3 text-[11px] leading-relaxed text-muted">
                Generated suggestions are not automatically
                verified. Review and test before use.
              </p>

            </div>

          )}

        </>

      )}

    </section>
  )
}
