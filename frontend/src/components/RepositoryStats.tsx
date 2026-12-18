
import {
  Star,
  GitFork,
  GitBranch,
  ExternalLink,
  FileCheck,
  FileX,
  Bug,
  ShieldAlert,
  AlertTriangle,
  FolderCode,
} from 'lucide-react'

import type {
  RepositoryReviewResponse,
} from '../types/repository'

interface RepositoryStatsProps {
  result: RepositoryReviewResponse
}

export default function RepositoryStats({
  result,
}: RepositoryStatsProps) {
  const score = result.quality_score

  const scoreColor =
    score === null
      ? '#64748b'
      : score >= 80
        ? '#22c55e'
        : score >= 60
          ? '#eab308'
          : '#ef4444'

  const scoreLabel =
    score === null
      ? 'Not available'
      : score >= 80
        ? 'Good quality'
        : score >= 60
          ? 'Needs improvement'
          : 'Poor quality'

  const circumference = 2 * Math.PI * 52

  const progress =
    score === null
      ? 0
      : Math.min(100, Math.max(0, score))

  const coverage =
    result.total_eligible_files > 0
      ? (
          (result.files_analyzed /
            result.total_eligible_files) *
          100
        ).toFixed(1)
      : '0'

  const stats = [
    {
      label: 'Files analyzed',
      value: `${result.files_analyzed} / ${result.files_fetched}`,
      icon: FileCheck,
      color: 'text-blue-400',
    },
    {
      label: 'Potential issues',
      value: result.total_issues,
      icon: Bug,
      color: 'text-yellow-400',
    },
    {
      label: 'Security risks',
      value: result.security_risks,
      icon: ShieldAlert,
      color:
        result.security_risks > 0
          ? 'text-red-400'
          : 'text-green-400',
    },
    {
      label: 'High-risk issues',
      value: result.high_risk_issues,
      icon: AlertTriangle,
      color:
        result.high_risk_issues > 0
          ? 'text-red-400'
          : 'text-green-400',
    },
    {
      label: 'Failed files',
      value: result.files_failed,
      icon: FileX,
      color:
        result.files_failed > 0
          ? 'text-red-400'
          : 'text-green-400',
    },
    {
      label: 'Eligible files',
      value: result.total_eligible_files,
      icon: FolderCode,
      color: 'text-purple-400',
    },
  ]

  return (
    <div className="space-y-5">

      {/* Repository information */}
      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">

        <div className="flex items-start gap-4">

          <div className="rounded-xl bg-slate-800 p-3">
            <GitBranch className="h-8 w-8 text-white" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="break-all text-2xl font-bold text-white">
              {result.repository}
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {result.description || 'No description available.'}
            </p>
          </div>

          <a
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open GitHub repository"
            className="text-slate-400 transition hover:text-white"
          >
            <ExternalLink className="h-5 w-5" />
          </a>

        </div>

        <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-slate-300">

          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-yellow-400" />
            {result.stars.toLocaleString()} stars
          </div>

          <div className="flex items-center gap-2">
            <GitFork className="h-4 w-4 text-purple-400" />
            {result.forks.toLocaleString()} forks
          </div>

          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-blue-400" />
            {result.branch}
          </div>

        </div>

        <div className="mt-4 text-xs text-slate-500">
          Commit: {result.commit_sha.slice(0, 7)}
        </div>

      </div>

      {/* Quality score */}
      <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-slate-800 bg-[#111827] p-6">

        <svg
          viewBox="0 0 130 130"
          className="h-36 w-36 shrink-0"
          role="img"
          aria-label={`Code quality score: ${score ?? 'Not available'}`}
        >
          <circle
            cx="65"
            cy="65"
            r="52"
            fill="none"
            stroke="#253247"
            strokeWidth="10"
          />

          <circle
            cx="65"
            cy="65"
            r="52"
            fill="none"
            stroke={scoreColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={
              circumference * (1 - progress / 100)
            }
            transform="rotate(-90 65 65)"
          />

          <text
            x="65"
            y="66"
            textAnchor="middle"
            fontSize="32"
            fontWeight="bold"
            fill="white"
          >
            {score ?? 'N/A'}
          </text>

          <text
            x="65"
            y="84"
            textAnchor="middle"
            fontSize="12"
            fill="#94a3b8"
          >
            / 100
          </text>
        </svg>

        <div className="min-w-0 flex-1">

          <h3 className="text-xl font-semibold text-white">
            Code Quality Score
          </h3>

          <p
            className="mt-1 font-medium"
            style={{ color: scoreColor }}
          >
            {scoreLabel}
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Based on {result.files_analyzed} successfully
            analyzed files.
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Coverage: {result.files_analyzed} of{' '}
            {result.total_eligible_files} eligible files
            ({coverage}%)
          </p>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-500"
              style={{
                width: `${Math.min(100, Number(coverage))}%`,
              }}
            />
          </div>

          {result.tree_truncated && (
            <p className="mt-2 text-xs text-yellow-400">
              GitHub returned a truncated file tree.
              Coverage is based on the available files.
            </p>
          )}

        </div>
      </div>

      {/* Statistics cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">

        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-800 bg-[#111827] p-5"
            >
              <div className="flex items-center justify-between gap-2">

                <p className="text-sm text-slate-400">
                  {stat.label}
                </p>

                <Icon
                  className={`h-5 w-5 shrink-0 ${stat.color}`}
                />

              </div>

              <p
                className={`mt-3 text-3xl font-bold ${stat.color}`}
              >
                {stat.value}
              </p>

            </div>
          )
        })}

      </div>

    </div>
  )
}
