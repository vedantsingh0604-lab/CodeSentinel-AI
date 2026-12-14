
import {
  Download,
  FileJson,
  FileText,
} from 'lucide-react'

import type {
  CodeReviewResponse,
} from '../types/review'

interface Props {
  result: CodeReviewResponse
  language: string
}

export default function ExportReport({
  result,
  language,
}: Props) {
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

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function downloadJSON() {
    downloadFile(
      JSON.stringify({
        generated_at: new Date().toISOString(),
        language,
        ...result,
      }, null, 2),
      'codesentinel-report.json',
      'application/json'
    )
  }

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
      result.improved_code,
    ].join('\n')

    downloadFile(
      report,
      'codesentinel-report.txt',
      'text/plain'
    )
  }

  function downloadCode() {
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

    const extension = extensions[language] || 'txt'

    downloadFile(
      result.improved_code,
      `suggested_code.${extension}`,
      'text/plain'
    )
  }

  const buttonStyle =
    'flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white transition hover:bg-slate-700 disabled:opacity-50'

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111827] p-5">

      <h2 className="mb-4 text-lg font-semibold text-white">
        Export Analysis
      </h2>

      <div className="grid gap-3 md:grid-cols-3">

        <button
          onClick={downloadReport}
          className={buttonStyle}
        >
          <FileText size={18} />
          Text Report
        </button>

        <button
          onClick={downloadJSON}
          className={buttonStyle}
        >
          <FileJson size={18} />
          JSON Report
        </button>

        <button
          onClick={downloadCode}
          disabled={!result.improved_code}
          className={buttonStyle}
        >
          <Download size={18} />
          Suggested Code
        </button>

      </div>

    </section>
  )
}
