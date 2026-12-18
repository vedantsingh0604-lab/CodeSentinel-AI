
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
      ? 'text-accent'
      : score >= 50
        ? 'text-warning'
        : 'text-danger'

  const progressColor =
    score >= 80
      ? 'bg-accent'
      : score >= 50
        ? 'bg-warning'
        : 'bg-danger'

  const scoreLabel =
    score >= 80
      ? 'Good'
      : score >= 50
        ? 'Needs improvement'
        : 'Poor'

  const cards = [
    {
      label: 'Total issues',
      value: issues.length,
      description: 'Reported findings',
      color: 'text-foreground',
    },
    {
      label: 'Security risks',
      value: security,
      description: 'Security-related findings',
      color: security > 0
        ? 'text-danger'
        : 'text-foreground',
    },
    {
      label: 'High risk',
      value: highRisk,
      description: 'Critical and high severity',
      color: highRisk > 0
        ? 'text-warning'
        : 'text-foreground',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

      {/* Quality score */}

      <div className="workspace-panel flex flex-col justify-between p-4">

        <p className="text-xs font-medium text-muted">
          Quality score
        </p>

        <div className="mt-3 flex items-baseline gap-1">

          <span
            className={`font-mono text-3xl font-semibold tracking-tight ${
              result ? scoreColor : 'text-muted'
            }`}
          >
            {result ? score : '--'}
          </span>

          <span className="font-mono text-xs text-muted">
            / 100
          </span>

        </div>

        <div
          className="mt-3 h-1 overflow-hidden rounded-full bg-outline"
          role="progressbar"
          aria-label="Code quality score"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={result ? score : undefined}
        >

          <div
            className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
            style={{
              width: `${result
                ? Math.max(0, Math.min(100, score))
                : 0}%`,
            }}
          />

        </div>

        <p className="mt-2 text-[11px] text-muted">
          {result ? scoreLabel : 'Awaiting analysis'}
        </p>

      </div>

      {/* Remaining statistics */}

      {cards.map((card) => (

        <div
          key={card.label}
          className="workspace-panel flex flex-col justify-between p-4"
        >

          <p className="text-xs font-medium text-muted">
            {card.label}
          </p>

          <p
            className={`my-3 font-mono text-3xl font-semibold tracking-tight ${
              result ? card.color : 'text-muted'
            }`}
          >
            {result ? card.value : '--'}
          </p>

          <p className="text-[11px] leading-relaxed text-muted">
            {card.description}
          </p>

        </div>

      ))}

    </div>
  )
}
