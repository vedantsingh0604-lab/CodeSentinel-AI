
import {
  AlertTriangle,
  Lightbulb,
} from 'lucide-react'

import type { Issue } from '../types/review'

interface Props {
  issue: Issue
}

const severityStyles = {
  critical: 'border-red-500/30 bg-red-500/10 text-red-400',
  high: 'border-red-500/30 bg-red-500/10 text-red-400',
  medium: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400',
  low: 'border-blue-500/30 bg-blue-500/10 text-blue-400',
}

export default function IssueCard({ issue }: Props) {
  return (
    <article className="rounded-xl border border-slate-800 bg-[#0d1424] p-4">

      <div className="mb-3 flex flex-wrap items-center gap-2">

        <span
          className={`rounded-md border px-2 py-1 text-xs font-semibold uppercase ${severityStyles[issue.severity]}`}
        >
          {issue.severity}
        </span>

        <span className="text-xs text-slate-400">
          Line {issue.line}
        </span>

        <span className="ml-auto text-xs text-slate-400">
          {issue.category}
        </span>

      </div>

      <div className="flex items-start gap-2">

        <AlertTriangle
          size={18}
          className="mt-1 shrink-0 text-slate-400"
        />

        <p className="text-sm leading-relaxed text-slate-200">
          {issue.description}
        </p>

      </div>

      <div className="mt-4 rounded-lg bg-emerald-500/5 p-3">

        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-400">
          <Lightbulb size={16} />
          Suggested Fix
        </div>

        <p className="break-words text-sm leading-relaxed text-slate-300">
          {issue.suggestion}
        </p>

      </div>

    </article>
  )
}
