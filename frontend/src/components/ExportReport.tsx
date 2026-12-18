
import {
  Download,
  FileJson,
  FileText,
  FileCode,
  ShieldAlert,
} from 'lucide-react'

import type {
  CodeReviewResponse,
} from '../types/review'

interface Props {
  result: CodeReviewResponse
  language: string
}

const extensions: Record<string, string> = {
  python: 'py',
  javascript: 'js',
  typescript: 'ts',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
  go: 'go',
  rust: 'rs',
}

export default function ExportReport({
  result,
  language,
}: Props) {

  const extension = extensions[language] || 'txt'

  const hasSuggestedCode = Boolean(
    result.improved_code?.trim()
  )

  /* File download utility */

  function downloadFile(
    content: string,
    filename: string,
    type: string
  ) {

    const blob = new Blob([content], { type })

    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')

    link.href = url
    link.download = filename

    document.body.appendChild(link)

    link.click()
    link.remove()

    window.setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 1000)
  }

  /* JSON report */

  function downloadJSON() {

    downloadFile(
      JSON.stringify(
        {
          generated_at: new Date().toISOString(),
          language,
          ...result,
        },
        null,
        2
      ),
      'codesentinel-report.json',
      'application/json'
    )
  }

  /* Human-readable text report */

  function downloadReport() {

    const report = [
      'CODESENTINEL AI',
      'CODE REVIEW REPORT',
      '==============================',

      `Date: ${new Date().toLocaleString()}`,
      `Language: ${language}`,
      `Quality Score: ${result.quality_score}/100`,
      `Total Issues: ${result.issues.length}`,

      '',
      'SUMMARY',

      result.summary,

      '',
      'DETECTED ISSUES',

      ...result.issues.map((issue, index) =>
        [
          '',
          `Issue ${index + 1}`,
          `Line: ${issue.line}`,
          `Severity: ${issue.severity}`,
          `Category: ${issue.category}`,
          `Description: ${issue.description}`,
          `Suggestion: ${issue.suggestion}`,
        ].join('\n')
      ),

      '',
      'AI SUGGESTED CODE (UNVERIFIED)',

      result.improved_code ||
        'No proposed code available.',

      '',
      'NOTICE',

      'AI-generated findings and code may contain errors.',
      'Review and test all proposed changes before use.',

    ].join('\n')

    downloadFile(
      report,
      'codesentinel-report.txt',
      'text/plain;charset=utf-8'
    )
  }

  /* Proposed source code */

  function downloadCode() {

    if (!hasSuggestedCode) return

    downloadFile(
      result.improved_code,
      `suggested_code.${extension}`,
      'text/plain;charset=utf-8'
    )
  }

  const exportOptions = [
    {
      title: 'Text report',
      description:
        'Readable summary, findings and suggestions.',
      filename: 'codesentinel-report.txt',
      format: 'TXT',
      icon: FileText,
      action: downloadReport,
      disabled: false,
    },
    {
      title: 'JSON report',
      description:
        'Structured analysis data for further processing.',
      filename: 'codesentinel-report.json',
      format: 'JSON',
      icon: FileJson,
      action: downloadJSON,
      disabled: false,
    },
    {
      title: 'Proposed source',
      description: hasSuggestedCode
        ? 'Unverified AI-generated source code.'
        : 'No proposed source code available.',
      filename: `suggested_code.${extension}`,
      format: extension.toUpperCase(),
      icon: FileCode,
      action: downloadCode,
      disabled: !hasSuggestedCode,
    },
  ]

  return (
    <section className="workspace-panel overflow-hidden">

      {/* Export header */}

      <div className="flex items-center justify-between gap-3 border-b border-outline px-4 py-3">

        <div>

          <h2 className="text-[13px] font-medium text-foreground">
            Export analysis
          </h2>

          <p className="mt-1 text-[11px] text-muted">
            Save the current analysis to your device
          </p>

        </div>

        <Download
          className="h-4 w-4 text-muted"
          strokeWidth={1.7}
        />

      </div>

      {/* Export options */}

      <div className="grid grid-cols-1 md:grid-cols-3">

        {exportOptions.map((option) => {

          const Icon = option.icon

          return (

            <div
              key={option.title}
              className="flex min-w-0 flex-col border-b border-outline p-4 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0"
            >

              <div className="flex items-center justify-between gap-3">

                <Icon
                  className="h-5 w-5 text-muted"
                  strokeWidth={1.5}
                />

                <span className="rounded border border-outline bg-workspace px-2 py-1 font-mono text-[10px] text-muted">
                  .{option.format.toLowerCase()}
                </span>

              </div>

              <h3 className="mt-4 text-xs font-medium text-foreground">
                {option.title}
              </h3>

              <p className="mt-2 flex-1 text-[11px] leading-relaxed text-muted">
                {option.description}
              </p>

              <p
                title={option.filename}
                className="mt-3 truncate font-mono text-[10px] text-muted"
              >
                {option.filename}
              </p>

              <button
                type="button"
                onClick={option.action}
                disabled={option.disabled}
                className="workspace-button-secondary mt-4 w-full disabled:opacity-40"
              >

                <Download
                  size={13}
                  strokeWidth={1.7}
                />

                {option.disabled
                  ? 'Unavailable'
                  : 'Download'}

              </button>

            </div>

          )
        })}

      </div>

      {/* Export notice */}

      <div className="flex items-start gap-2 border-t border-outline bg-workspace px-4 py-3">

        <ShieldAlert
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning"
          strokeWidth={1.7}
        />

        <p className="text-[11px] leading-relaxed text-muted">
          Exported reports may contain unverified AI findings
          and proposed code. Review the contents before sharing
          or using them.
        </p>

      </div>

    </section>
  )
}
