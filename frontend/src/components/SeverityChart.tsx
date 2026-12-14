
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import type { Issue } from '../types/review'

interface Props {
  issues: Issue[]
}

export default function SeverityChart({ issues }: Props) {
  const data = [
    {
      name: 'Critical',
      value: issues.filter(i => i.severity === 'critical').length,
      color: '#dc2626',
    },
    {
      name: 'High',
      value: issues.filter(i => i.severity === 'high').length,
      color: '#f97316',
    },
    {
      name: 'Medium',
      value: issues.filter(i => i.severity === 'medium').length,
      color: '#eab308',
    },
    {
      name: 'Low',
      value: issues.filter(i => i.severity === 'low').length,
      color: '#3b82f6',
    },
  ]

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111827] p-5">

      <h2 className="text-lg font-semibold text-white">
        Severity Distribution
      </h2>

      {issues.length === 0 ? (
        <p className="py-16 text-center text-slate-400">
          No issues detected.
        </p>
      ) : (
        <div className="h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={3}
                stroke="none"
              >
                {data.map(item => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}
              </Pie>

              <Tooltip
                contentStyle={{
                  backgroundColor: '#0d1424',
                  border: '1px solid #334155',
                  borderRadius: '10px',
                }}
                itemStyle={{ color: '#ffffff' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">

        {data.map(item => (
          <div
            key={item.name}
            className="flex items-center justify-between rounded-lg bg-slate-900 p-3"
          >
            <div className="flex items-center gap-2">

              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />

              <span className="text-sm text-slate-300">
                {item.name}
              </span>

            </div>

            <span className="font-bold text-white">
              {item.value}
            </span>

          </div>
        ))}

      </div>

    </section>
  )
}
