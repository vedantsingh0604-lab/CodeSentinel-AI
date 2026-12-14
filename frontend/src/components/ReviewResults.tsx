
import { useState } from 'react'
import Editor from '@monaco-editor/react'
import {
  ClipboardCheck,
  Copy,
  ScanSearch,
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

export default function ReviewResults({
  result,
  loading,
  language,
}: Props) {
  const [filter, setFilter] =
    useState<Severity | 'all'>('all')

  const [copyStatus, setCopyStatus] = useState('Copy')

  const issues = result?.issues ?? []

  const filteredIssues = issues.filter(
    (issue) =>
      filter === 'all' ||
      issue.severity === filter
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

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111827] p-5">

      <div className="mb-5 flex items-center gap-2">

        <ClipboardCheck className="text-indigo-400" />

        <h2 className="text-lg font-semibold text-white">
          Analysis Results
        </h2>

      </div>

      {loading ? (
        <div className="flex min-h-[350px] flex-col items-center justify-center text-slate-400">

          <ScanSearch
            size={48}
            className="mb-4 animate-pulse text-indigo-400"
          />

          <p>Analyzing your source code...</p>

          <p className="mt-2 text-xs">
            Local AI inference may take some time.
          </p>

        </div>
      ) : !result ? (
        <div className="flex min-h-[350px] flex-col items-center justify-center text-slate-500">

          <ScanSearch size={48} className="mb-4" />

          <p>No analysis results yet</p>

          <p className="mt-2 text-sm">
            Submit your code to begin.
          </p>

        </div>
      ) : (
        <>

          <p className="mb-5 rounded-xl bg-slate-900 p-4 text-sm leading-relaxed text-slate-300">
            {result.summary}
          </p>

          <div className="mb-4 flex flex-wrap gap-2">

            {(
              ['all', 'critical', 'high', 'medium', 'low'] as const
            ).map((severity) => (
              <button
                key={severity}
                onClick={() => setFilter(severity)}
                className={`rounded-lg px-3 py-2 text-xs capitalize ${
                  filter === severity
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {severity}
              </button>
            ))}

          </div>

          <div className="max-h-[500px] space-y-3 overflow-y-auto">

            {filteredIssues.map((issue, index) => (
              <IssueCard
                key={`${issue.line}-${index}`}
                issue={issue}
              />
            ))}

            {filteredIssues.length === 0 && (
              <p className="py-8 text-center text-slate-400">
                No issues in this category.
              </p>
            )}

          </div>

          {result.improved_code && (
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-800">

              <div className="flex items-center justify-between p-4">

                <h3 className="font-semibold text-white">
                  AI Suggested Code
                </h3>

                <button
                  onClick={copyCode}
                  className="flex items-center gap-2 text-sm text-indigo-400"
                >
                  <Copy size={16} />
                  {copyStatus}
                </button>

              </div>

              <Editor
                height="300px"
                language={language}
                value={result.improved_code}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 13,
                  automaticLayout: true,
                  wordWrap: 'on',
                }}
              />

              <p className="p-3 text-xs text-yellow-400">
                AI-generated suggestions are not yet
                automatically verified. Review before use.
              </p>

            </div>
          )}

        </>
      )}

    </section>
  )
}
