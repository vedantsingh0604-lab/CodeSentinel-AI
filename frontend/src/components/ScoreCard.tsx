
import {
  Activity,
  Bug,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react'

import type {
  CodeReviewResponse,
} from '../types/review'

interface Props {
  result: CodeReviewResponse | null
}

export default function ScoreCard({ result }: Props) {
  const score = result?.quality_score ?? 0

  const issues = result?.issues ?? []

  const security = issues.filter((issue) =>
    issue.category.toLowerCase().includes('security')
  ).length

  const highRisk = issues.filter(
    (issue) =>
      issue.severity === 'high' ||
      issue.severity === 'critical'
  ).length

  const scoreColor =
    score >= 80
      ? 'text-emerald-400'
      : score >= 50
        ? 'text-yellow-400'
        : 'text-red-400'

  const cards = [
    {
      label: 'Quality Score',
      value: result ? `${score}/100` : '--',
      icon: Activity,
      color: result ? scoreColor : 'text-slate-400',
    },
    {
      label: 'Total Issues',
      value: result ? issues.length : '--',
      icon: Bug,
      color: 'text-indigo-400',
    },
    {
      label: 'Security Risks',
      value: result ? security : '--',
      icon: ShieldAlert,
      color: 'text-orange-400',
    },
    {
      label: 'High Risk Issues',
      value: result ? highRisk : '--',
      icon: AlertTriangle,
      color: 'text-red-400',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

      {cards.map((card) => {
        const Icon = card.icon

        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-800 bg-[#111827] p-5"
          >

            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                {card.label}
              </p>

              <Icon
                size={22}
                className={card.color}
              />
            </div>

            <p className={`mt-4 text-3xl font-bold ${card.color}`}>
              {card.value}
            </p>

          </div>
        )
      })}

    </div>
  )
}
