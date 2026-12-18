
import { useState } from 'react'

import {
  ChevronRight,
  ChevronDown,
} from 'lucide-react'

import type { Issue } from '../types/review'

interface Props {
  issue: Issue
}

const severityStyles = {
  critical: {
    text: 'text-danger',
    border: 'border-l-danger',
    dot: 'bg-danger',
  },

  high: {
    text: 'text-danger',
    border: 'border-l-danger',
    dot: 'bg-danger',
  },

  medium: {
    text: 'text-warning',
    border: 'border-l-warning',
    dot: 'bg-warning',
  },

  low: {
    text: 'text-information',
    border: 'border-l-information',
    dot: 'bg-information',
  },
}

export default function IssueCard({ issue }: Props) {

  const [expanded, setExpanded] = useState(false)

  const style = severityStyles[issue.severity]

  return (
    <article
      className={`border-b border-l-2 border-outline px-4 py-4 transition-colors last:border-b-0 hover:bg-panel-hover/40 ${style.border}`}
    >

      {/* Issue metadata */}

      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">

        <div className="flex items-center gap-1.5">

          <span
            className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
          />

          <span
            className={`font-mono text-[10px] font-semibold uppercase tracking-wide ${style.text}`}
          >
            {issue.severity}
          </span>

        </div>

        <span className="h-3 w-px bg-outline" />

        <span className="text-[11px] text-muted">
          {issue.category}
        </span>

        <span className="ml-auto rounded border border-outline bg-workspace px-2 py-1 font-mono text-[10px] text-muted">
          L{issue.line}
        </span>

      </div>

      {/* Issue description */}

      <p className="break-words text-[13px] leading-relaxed text-foreground">
        {issue.description}
      </p>

      {/* Expandable suggestion */}

      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-accent hover:text-accent-hover"
      >

        {expanded ? (
          <ChevronDown size={13} />
        ) : (
          <ChevronRight size={13} />
        )}

        {expanded
          ? 'Hide suggestion'
          : 'View suggestion'}

      </button>

      {expanded && (

        <div className="mt-3 rounded border border-outline bg-workspace p-3">

          <p className="mb-2 font-mono text-[10px] uppercase tracking-wide text-muted">
            Suggested fix
          </p>

          <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-foreground">
            {issue.suggestion}
          </p>

        </div>

      )}

    </article>
  )
}
