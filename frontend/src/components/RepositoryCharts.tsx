
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

import type {
  RepositoryReviewResponse,
} from '../types/repository'

interface RepositoryChartsProps {
  result: RepositoryReviewResponse
}

/* Muted language palette */

const LANGUAGE_COLORS = [
  '#B4CE86',
  '#8FAAB8',
  '#C5A8D5',
  '#D6B36A',
  '#C58C70',
  '#7FA69A',
  '#A6A5C4',
  '#A69C78',
  '#D97777',
  '#969E91',
]

const LANGUAGE_NAMES: Record<string, string> = {
  python: 'Python',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  java: 'Java',
  cpp: 'C++',
  c: 'C',
  go: 'Go',
  rust: 'Rust',
}

/* Shared chart styling */

const tooltipStyle = {
  backgroundColor: '#222521',
  border: '1px solid #373C35',
  borderRadius: '5px',
  color: '#E7E9E3',
  fontSize: '12px',
  boxShadow: 'none',
}

export default function RepositoryCharts({
  result,
}: RepositoryChartsProps) {

  const severityData = [
    {
      name: 'Critical',
      count: result.severity_distribution.critical,
      color: '#D97777',
    },
    {
      name: 'High',
      count: result.severity_distribution.high,
      color: '#C58C70',
    },
    {
      name: 'Medium',
      count: result.severity_distribution.medium,
      color: '#D6B36A',
    },
    {
      name: 'Low',
      count: result.severity_distribution.low,
      color: '#8FAAB8',
    },
  ]

  const languageData = Object.entries(
    result.languages
  )
    .filter(([, count]) => count > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([language, count], index) => ({
      name:
        LANGUAGE_NAMES[language] ||
        language.charAt(0).toUpperCase() +
          language.slice(1),

      value: count,

      color:
        LANGUAGE_COLORS[
          index % LANGUAGE_COLORS.length
        ],
    }))
    .sort((a, b) => b.value - a.value)

  const totalFiles = languageData.reduce(
    (sum, item) => sum + item.value,
    0
  )

  const maximumSeverity = Math.max(
    1,
    ...severityData.map((item) => item.count)
  )

  return (
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">

      {/* Severity distribution */}

      <section className="workspace-panel flex min-w-0 flex-col overflow-hidden">

        <div className="border-b border-outline px-4 py-3">

          <h3 className="text-[13px] font-medium text-foreground">
            Severity distribution
          </h3>

          <p className="mt-1 text-[11px] text-muted">
            Findings across successfully analyzed files
          </p>

        </div>

        <div className="flex-1 p-4">

          {result.files_analyzed === 0 ? (

            <div className="flex h-[220px] items-center justify-center text-center text-xs text-muted">
              No successfully analyzed files.
            </div>

          ) : (

            <div className="h-[220px] w-full">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={severityData}
                  layout="vertical"
                  margin={{
                    top: 10,
                    right: 16,
                    bottom: 5,
                    left: 0,
                  }}
                  barCategoryGap="35%"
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
                    stroke="#969E91"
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
                    stroke="#969E91"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fill: '#969E91',
                    }}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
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
                    dataKey="count"
                    name="Findings"
                    radius={[0, 3, 3, 0]}
                    maxBarSize={18}
                    animationDuration={500}
                  >

                    {severityData.map((entry) => (

                      <Cell
                        key={entry.name}
                        fill={entry.color}
                      />

                    ))}

                  </Bar>

                </BarChart>

              </ResponsiveContainer>

            </div>

          )}

          {/* Severity breakdown */}

          <div className="grid grid-cols-4 gap-2 border-t border-outline pt-4">

            {severityData.map((item) => (

              <div
                key={item.name}
                className="min-w-0"
              >

                <div className="flex items-center gap-1.5">

                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <span className="text-[10px] text-muted">
                    {item.name}
                  </span>

                </div>

                <p
                  className="mt-2 font-mono text-lg font-semibold"
                  style={{
                    color:
                      item.count > 0
                        ? item.color
                        : '#969E91',
                  }}
                >
                  {item.count}
                </p>

              </div>

            ))}

          </div>

        </div>

        <div className="flex items-center justify-between border-t border-outline bg-workspace px-4 py-3">

          <span className="text-[11px] text-muted">
            Total reported findings
          </span>

          <span className="font-mono text-xs font-medium text-foreground">
            {result.total_issues}
          </span>

        </div>

      </section>

      {/* Programming language distribution */}

      <section className="workspace-panel flex min-w-0 flex-col overflow-hidden">

        <div className="border-b border-outline px-4 py-3">

          <h3 className="text-[13px] font-medium text-foreground">
            Language distribution
          </h3>

          <p className="mt-1 text-[11px] text-muted">
            Programming languages in fetched source files
          </p>

        </div>

        <div className="flex-1 p-4">

          {totalFiles === 0 ? (

            <div className="flex h-[220px] items-center justify-center text-xs text-muted">
              No language data available.
            </div>

          ) : (

            <>

              {/* Donut chart */}

              <div className="relative h-[220px] w-full">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <PieChart>

                    <Pie
                      data={languageData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={
                        languageData.length > 1
                          ? 3
                          : 0
                      }
                      stroke="none"
                      animationDuration={500}
                    >

                      {languageData.map((entry) => (

                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />

                      ))}

                    </Pie>

                    <Tooltip
                      contentStyle={tooltipStyle}
                      itemStyle={{
                        color: '#E7E9E3',
                      }}
                    />

                  </PieChart>

                </ResponsiveContainer>

                {/* Donut center label */}

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                  <span className="font-mono text-3xl font-semibold tracking-tight text-foreground">
                    {totalFiles}
                  </span>

                  <span className="mt-1 text-[10px] uppercase tracking-wider text-muted">
                    {totalFiles === 1
                      ? 'File'
                      : 'Files'}
                  </span>

                </div>

              </div>

              {/* Language breakdown table */}

              <div className="border-t border-outline">

                <div className="grid grid-cols-[minmax(0,1fr)_55px_65px] gap-3 border-b border-outline py-2">

                  <span className="text-[10px] uppercase tracking-wide text-muted">
                    Language
                  </span>

                  <span className="text-right text-[10px] uppercase tracking-wide text-muted">
                    Files
                  </span>

                  <span className="text-right text-[10px] uppercase tracking-wide text-muted">
                    Share
                  </span>

                </div>

                {languageData.map((language) => (

                  <div
                    key={language.name}
                    className="grid grid-cols-[minmax(0,1fr)_55px_65px] items-center gap-3 border-b border-outline py-2.5 last:border-b-0"
                  >

                    <div className="flex min-w-0 items-center gap-2">

                      <span
                        className="h-2 w-2 shrink-0 rounded-sm"
                        style={{
                          backgroundColor:
                            language.color,
                        }}
                      />

                      <span className="truncate text-xs text-foreground">
                        {language.name}
                      </span>

                    </div>

                    <span className="text-right font-mono text-xs text-muted">
                      {language.value}
                    </span>

                    <span className="text-right font-mono text-xs text-foreground">
                      {(
                        (language.value / totalFiles) *
                        100
                      ).toFixed(1)}
                      %
                    </span>

                  </div>

                ))}

              </div>

            </>

          )}

        </div>

        <div className="flex items-center justify-between border-t border-outline bg-workspace px-4 py-3">

          <span className="text-[11px] text-muted">
            Languages detected
          </span>

          <span className="font-mono text-xs font-medium text-foreground">
            {languageData.length}
          </span>

        </div>

      </section>

    </div>
  )
}
