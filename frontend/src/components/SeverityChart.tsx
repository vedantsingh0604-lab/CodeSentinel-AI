
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import { CheckCircle } from 'lucide-react'

import type { Issue } from '../types/review'

interface Props {
  issues: Issue[]
}

export default function SeverityChart({ issues }: Props) {

  const data = [
    {
      name: 'Critical',
      value: issues.filter(
        i => i.severity === 'critical'
      ).length,
      color: '#D97777',
    },
    {
      name: 'High',
      value: issues.filter(
        i => i.severity === 'high'
      ).length,
      color: '#C58C70',
    },
    {
      name: 'Medium',
      value: issues.filter(
        i => i.severity === 'medium'
      ).length,
      color: '#D6B36A',
    },
    {
      name: 'Low',
      value: issues.filter(
        i => i.severity === 'low'
      ).length,
      color: '#8FAAB8',
    },
  ]

  const maximumSeverity = Math.max(
    1,
    ...data.map(item => item.value)
  )

  return (
    <section className="workspace-panel overflow-hidden">

      {/* Chart header */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline px-4 py-3">

        <div>

          <h2 className="text-[13px] font-medium text-foreground">
            Severity distribution
          </h2>

          <p className="mt-1 text-[11px] text-muted">
            Reported findings grouped by severity
          </p>

        </div>

        <span className="font-mono text-[11px] text-muted">
          {issues.length} findings
        </span>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">

        {/* Severity chart */}

        <div className="min-w-0 border-b border-outline p-4 lg:border-b-0 lg:border-r">

          {issues.length === 0 ? (

            <div className="flex h-[220px] flex-col items-center justify-center gap-3">

              <CheckCircle
                className="h-7 w-7 text-accent"
                strokeWidth={1.5}
              />

              <p className="text-xs text-foreground">
                No potential issues detected
              </p>

              <p className="text-[11px] text-muted">
                The analysis returned no findings.
              </p>

            </div>

          ) : (

            <div className="h-[220px] w-full">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={data}
                  layout="vertical"
                  barCategoryGap="35%"
                  margin={{
                    top: 10,
                    right: 20,
                    bottom: 5,
                    left: 0,
                  }}
                >

                  <CartesianGrid
                    stroke="#373C35"
                    strokeDasharray="3 3"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    domain={[0, maximumSeverity]}
                    allowDecimals={false}
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fill: '#969E91',
                    }}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={65}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fill: '#969E91',
                    }}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#222521',
                      border: '1px solid #373C35',
                      borderRadius: '5px',
                      fontSize: '12px',
                      color: '#E7E9E3',
                    }}
                    labelStyle={{
                      color: '#E7E9E3',
                    }}
                    itemStyle={{
                      color: '#E7E9E3',
                    }}
                    cursor={{
                      fill: '#2B2F29',
                    }}
                  />

                  <Bar
                    dataKey="value"
                    name="Findings"
                    radius={[0, 3, 3, 0]}
                    maxBarSize={18}
                    animationDuration={500}
                  >

                    {data.map(item => (

                      <Cell
                        key={item.name}
                        fill={item.color}
                      />

                    ))}

                  </Bar>

                </BarChart>

              </ResponsiveContainer>

            </div>

          )}

        </div>

        {/* Severity breakdown */}

        <div className="flex flex-col justify-center p-4 sm:p-5">

          <div className="mb-2 grid grid-cols-[minmax(0,1fr)_45px_65px] gap-3 border-b border-outline pb-3">

            <span className="text-[10px] uppercase tracking-wide text-muted">
              Severity
            </span>

            <span className="text-right text-[10px] uppercase tracking-wide text-muted">
              Count
            </span>

            <span className="text-right text-[10px] uppercase tracking-wide text-muted">
              Share
            </span>

          </div>

          {data.map(item => {

            const percentage =
              issues.length > 0
                ? (item.value / issues.length) * 100
                : 0

            return (

              <div
                key={item.name}
                className="grid grid-cols-[minmax(0,1fr)_45px_65px] items-center gap-3 border-b border-outline py-3 last:border-b-0"
              >

                <div className="flex min-w-0 items-center gap-2">

                  <span
                    className="h-2 w-2 shrink-0 rounded-sm"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <span className="text-xs text-foreground">
                    {item.name}
                  </span>

                </div>

                <span
                  className="text-right font-mono text-xs font-medium"
                  style={{
                    color:
                      item.value > 0
                        ? item.color
                        : '#969E91',
                  }}
                >
                  {item.value}
                </span>

                <span className="text-right font-mono text-xs text-muted">
                  {percentage.toFixed(1)}%
                </span>

              </div>

            )

          })}

        </div>

      </div>

      {/* Chart footer */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline bg-workspace px-4 py-3">

        <span className="text-[11px] text-muted">
          Distribution of reported findings
        </span>

        <span className="font-mono text-[11px] text-foreground">
          Total: {issues.length}
        </span>

      </div>

    </section>
  )
}
