
import { useEffect, useId, useState } from 'react'

import {
  FileCode,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Code2,
  Copy,
  Check,
  ShieldAlert,
} from 'lucide-react'

import type {
  FileReviewResult,
} from '../types/repository'

interface RepositoryFileReportsProps {
  files: FileReviewResult[]
}

const severityStyles: Record<string, string> = {
  critical: 'text-danger',
  high: 'text-[#c58c70]',
  medium: 'text-warning',
  low: 'text-information',
}

const severityOrder: Record<string, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

function formatSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  return `${(bytes / 1024).toFixed(2)} KB`
}

function getScoreColor(score: number | null) {
  if (score === null) return 'text-muted'
  if (score >= 80) return 'text-accent'
  if (score >= 60) return 'text-warning'

  return 'text-danger'
}

function FileReportCard({
  file,
}: {
  file: FileReviewResult
}) {

  const [expanded, setExpanded] = useState(false)
  const [showCode, setShowCode] = useState(false)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState('')

  const reportId = useId()
  const codeId = useId()

  const failed = file.status === 'failed'

  const sortedIssues = [...file.issues].sort(
    (a, b) =>
      (severityOrder[a.severity.toLowerCase()] ?? 4) -
      (severityOrder[b.severity.toLowerCase()] ?? 4)
  )

  const fileStats = [
    {
      label: 'Findings',
      value: file.total_issues,
      color: 'text-foreground',
    },
    {
      label: 'Security risks',
      value: file.security_risks,
      color:
        file.security_risks > 0
          ? 'text-danger'
          : 'text-foreground',
    },
    {
      label: 'High risk',
      value: file.high_risk_issues,
      color:
        file.high_risk_issues > 0
          ? 'text-warning'
          : 'text-foreground',
    },
  ]

  /* Clipboard feedback */

  useEffect(() => {
    if (!copied) return

    const timer = window.setTimeout(() => {
      setCopied(false)
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [copied])

  const handleCopy = async () => {
    setCopyError('')

    try {
      await navigator.clipboard.writeText(
        file.improved_code
      )

      setCopied(true)

    } catch {
      setCopied(false)

      setCopyError(
        'Unable to copy code. Please copy it manually.'
      )
    }
  }

  return (
    <article className="border-b border-outline last:border-b-0">

      {/* Compact file row */}

      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        aria-controls={reportId}
        className={`grid w-full grid-cols-[minmax(0,1fr)_48px_48px_16px] items-center gap-2 px-3 py-3 text-left transition-colors sm:grid-cols-[minmax(0,1fr)_80px_70px_20px] sm:gap-3 sm:px-4 ${
          expanded
            ? 'bg-panel-hover'
            : 'hover:bg-panel-hover'
        }`}
      >

        {/* File information */}

        <div className="flex min-w-0 items-center gap-3">

          <FileCode
            className="hidden h-4 w-4 shrink-0 text-muted sm:block"
            strokeWidth={1.6}
          />

          <div className="min-w-0">

            <p
              title={file.path}
              className="break-all font-mono text-xs font-medium text-foreground"
            >
              {file.path}
            </p>

            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-muted">

              <span className="capitalize">
                {file.language}
              </span>

              <span className="text-subtle">·</span>

              <span className="font-mono">
                {formatSize(file.size)}
              </span>

              {failed && (
                <>
                  <span className="text-subtle">·</span>

                  <span className="text-danger">
                    Failed
                  </span>
                </>
              )}

            </div>

          </div>

        </div>

        {/* Quality score */}

        <span
          className={`text-center font-mono text-sm font-semibold ${
            failed
              ? 'text-muted'
              : getScoreColor(file.quality_score)
          }`}
        >
          {failed || file.quality_score === null
            ? 'N/A'
            : file.quality_score}
        </span>

        {/* Issue count */}

        <span className="text-center font-mono text-xs text-foreground">
          {failed ? '—' : file.total_issues}
        </span>

        {/* Expand indicator */}

        {expanded ? (

          <ChevronDown
            className="h-4 w-4 text-accent"
            strokeWidth={1.7}
          />

        ) : (

          <ChevronRight
            className="h-4 w-4 text-muted"
            strokeWidth={1.7}
          />

        )}

      </button>

      {/* Expanded file report */}

      <div id={reportId} hidden={!expanded}>

        {expanded && (

          <div className="space-y-5 border-t border-outline bg-workspace p-4 sm:p-5">

            {failed ? (

              /* Failed file diagnostics */

              <div className="flex items-start gap-3 rounded-md border border-danger/30 bg-danger/5 p-3">

                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                  strokeWidth={1.7}
                />

                <div className="min-w-0">

                  <p className="text-xs font-medium text-danger">
                    File analysis failed
                  </p>

                  <p className="mt-2 break-words text-xs leading-relaxed text-muted">
                    {file.error ||
                      'Unknown analysis error.'}
                  </p>

                </div>

              </div>

            ) : (

              <>

                {/* Analysis status */}

                <div className="flex flex-wrap items-center justify-between gap-2">

                  <div className="flex items-center gap-2">

                    <CheckCircle
                      className="h-4 w-4 text-accent"
                      strokeWidth={1.7}
                    />

                    <span className="text-xs text-foreground">
                      Analysis completed
                    </span>

                  </div>

                  <span className="font-mono text-[10px] uppercase text-muted">
                    {file.language}
                  </span>

                </div>

                {/* Analysis summary */}

                <div className="space-y-2">

                  <h4 className="section-label">
                    Analysis summary
                  </h4>

                  <p className="break-words text-xs leading-relaxed text-foreground">
                    {file.summary ||
                      'No summary available.'}
                  </p>

                </div>

                {/* File statistics */}

                <div className="grid grid-cols-3 gap-2 sm:gap-3">

                  {fileStats.map((stat) => (

                    <div
                      key={stat.label}
                      className="workspace-panel p-3"
                    >

                      <p className="text-[10px] text-muted">
                        {stat.label}
                      </p>

                      <p
                        className={`mt-2 font-mono text-xl font-semibold ${stat.color}`}
                      >
                        {stat.value}
                      </p>

                    </div>

                  ))}

                </div>

                {/* Detected findings */}

                <section className="space-y-3">

                  <div className="flex items-center justify-between border-b border-outline pb-3">

                    <h4 className="section-label">
                      Detected findings
                    </h4>

                    <span className="font-mono text-[11px] text-muted">
                      {sortedIssues.length} issues
                    </span>

                  </div>

                  {sortedIssues.length === 0 ? (

                    <div className="flex items-center gap-2 rounded-md border border-outline bg-panel p-3">

                      <CheckCircle
                        className="h-4 w-4 shrink-0 text-accent"
                        strokeWidth={1.7}
                      />

                      <p className="text-xs text-muted">
                        No potential issues detected by
                        the analysis.
                      </p>

                    </div>

                  ) : (

                    <div className="overflow-hidden rounded-md border border-outline bg-panel">

                      {sortedIssues.map((issue, index) => (

                        <article
                          key={`${issue.line}-${index}`}
                          className="space-y-3 border-b border-outline p-4 last:border-b-0"
                        >

                          {/* Finding metadata */}

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">

                            <span
                              className={`flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase ${
                                severityStyles[
                                  issue.severity.toLowerCase()
                                ] || 'text-muted'
                              }`}
                            >

                              <span className="h-1.5 w-1.5 rounded-full bg-current" />

                              {issue.severity}

                            </span>

                            <span className="text-outline">
                              /
                            </span>

                            <span className="text-[11px] text-muted">
                              {issue.category}
                            </span>

                            <span className="ml-auto rounded border border-outline bg-workspace px-2 py-1 font-mono text-[10px] text-muted">
                              L{issue.line}
                            </span>

                          </div>

                          {/* Finding description */}

                          <p className="break-words text-xs leading-relaxed text-foreground">
                            {issue.description}
                          </p>

                          {/* Suggested fix */}

                          <div className="border-l-2 border-accent/40 pl-3">

                            <p className="mb-1.5 text-[11px] font-medium text-accent">
                              Suggested fix
                            </p>

                            <p className="break-words text-xs leading-relaxed text-muted">
                              {issue.suggestion}
                            </p>

                          </div>

                        </article>

                      ))}

                    </div>

                  )}

                </section>

                {/* AI-proposed code */}

                {file.improved_code && (

                  <section className="overflow-hidden rounded-md border border-outline bg-panel">

                    <button
                      type="button"
                      aria-expanded={showCode}
                      aria-controls={codeId}
                      onClick={() =>
                        setShowCode((value) => !value)
                      }
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-panel-hover"
                    >

                      <div className="flex items-center gap-2">

                        <Code2
                          className="h-4 w-4 text-muted"
                          strokeWidth={1.7}
                        />

                        <span className="text-xs font-medium text-foreground">
                          Proposed code
                        </span>

                        <span className="hidden text-[10px] text-muted sm:inline">
                          AI-generated
                        </span>

                      </div>

                      {showCode ? (

                        <ChevronDown
                          className="h-4 w-4 text-accent"
                        />

                      ) : (

                        <ChevronRight
                          className="h-4 w-4 text-muted"
                        />

                      )}

                    </button>

                    <div id={codeId} hidden={!showCode}>

                      {showCode && (

                        <div className="border-t border-outline">

                          {/* Code toolbar */}

                          <div className="flex items-center justify-between gap-3 border-b border-outline bg-panel px-4 py-2">

                            <span className="font-mono text-[10px] uppercase text-muted">
                              {file.language}
                            </span>

                            <button
                              type="button"
                              onClick={handleCopy}
                              className="flex items-center gap-1.5 rounded border border-outline bg-workspace px-2.5 py-1.5 text-[11px] text-muted transition-colors hover:text-foreground"
                            >

                              {copied ? (

                                <>

                                  <Check
                                    size={13}
                                    className="text-accent"
                                  />

                                  Copied

                                </>

                              ) : (

                                <>

                                  <Copy size={13} />

                                  Copy code

                                </>

                              )}

                            </button>

                          </div>

                          <span
                            role="status"
                            className="sr-only"
                          >
                            {copied
                              ? 'Code copied to clipboard'
                              : ''}
                          </span>

                          {copyError && (

                            <p
                              role="alert"
                              className="border-b border-outline px-4 py-2 text-xs text-danger"
                            >
                              {copyError}
                            </p>

                          )}

                          {/* Source code display */}

                          <pre className="max-h-[400px] overflow-auto bg-[#1c1e1b] p-4 font-mono text-xs leading-relaxed text-foreground">
                            <code>
                              {file.improved_code}
                            </code>
                          </pre>

                          {/* AI safety notice */}

                          <div className="flex items-start gap-2 border-t border-outline px-4 py-3">

                            <ShieldAlert
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning"
                              strokeWidth={1.7}
                            />

                            <p className="text-[11px] leading-relaxed text-muted">
                              AI-generated code may contain
                              errors. Review and test all
                              proposed changes before use.
                            </p>

                          </div>

                        </div>

                      )}

                    </div>

                  </section>

                )}

              </>

            )}

          </div>

        )}

      </div>

    </article>
  )
}

export default function RepositoryFileReports({
  files,
}: RepositoryFileReportsProps) {

  const completedFiles = files.filter(
    (file) => file.status === 'completed'
  ).length

  const failedFiles = files.filter(
    (file) => file.status === 'failed'
  ).length

  const totalIssues = files.reduce(
    (sum, file) => sum + file.total_issues,
    0
  )

  return (
    <section className="workspace-panel overflow-hidden">

      {/* File table summary */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline px-4 py-3">

        <h2 className="text-[13px] font-medium text-foreground">
          Individual file reports
        </h2>

        <span className="font-mono text-[11px] text-muted">
          {files.length} files
        </span>

      </div>

      {files.length === 0 ? (

        <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 p-6">

          <FileCode
            className="h-7 w-7 text-subtle"
            strokeWidth={1.4}
          />

          <p className="text-xs text-muted">
            No file reports available.
          </p>

        </div>

      ) : (

        <>

          {/* Table column headings */}

          <div className="grid grid-cols-[minmax(0,1fr)_48px_48px_16px] items-center gap-2 border-b border-outline bg-workspace px-3 py-3 sm:grid-cols-[minmax(0,1fr)_80px_70px_20px] sm:gap-3 sm:px-4">

            <span className="text-[10px] font-medium uppercase tracking-wide text-muted">
              File path
            </span>

            <span className="text-center text-[10px] font-medium uppercase tracking-wide text-muted">
              Score
            </span>

            <span className="text-center text-[10px] font-medium uppercase tracking-wide text-muted">
              Issues
            </span>

            <span />

          </div>

          {/* Expandable file rows */}

          {files.map((file) => (

            <FileReportCard
              key={file.path}
              file={file}
            />

          ))}

        </>

      )}

      {/* File report footer */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline bg-workspace px-4 py-3">

        <div className="flex flex-wrap items-center gap-4">

          <div className="flex items-center gap-1.5">

            <span className="h-1.5 w-1.5 rounded-full bg-accent" />

            <span className="font-mono text-[11px] text-muted">
              {completedFiles} analyzed
            </span>

          </div>

          <div className="flex items-center gap-1.5">

            <span
              className={`h-1.5 w-1.5 rounded-full ${
                failedFiles > 0
                  ? 'bg-danger'
                  : 'bg-subtle'
              }`}
            />

            <span className="font-mono text-[11px] text-muted">
              {failedFiles} failed
            </span>

          </div>

        </div>

        <span className="font-mono text-[11px] text-muted">
          {totalIssues} potential issues
        </span>

      </div>

    </section>
  )
}
