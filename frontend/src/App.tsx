
import { useState } from 'react'

import {
  Terminal,
  Code2,
  GitBranch,
} from 'lucide-react'

import Dashboard from './pages/Dashboard'
import RepositoryDashboard from './pages/RepositoryDashboard'

type ActivePage = 'code' | 'repository'

export default function App() {
  const [activePage, setActivePage] =
    useState<ActivePage>('code')

  const [repositoryVisited, setRepositoryVisited] =
    useState(false)

  const openRepository = () => {
    setRepositoryVisited(true)
    setActivePage('repository')
  }

  const navigationClass = (page: ActivePage) =>
    `flex items-center gap-2 whitespace-nowrap
    border-b-2 px-1 py-3 text-[13px]
    font-medium transition-colors ${
      activePage === page
        ? 'border-accent text-accent'
        : 'border-transparent text-muted hover:text-foreground'
    }`

  return (
    <div className="min-h-screen bg-workspace text-foreground">

      {/* Application shell */}

      <header className="sticky top-0 z-50 border-b border-outline bg-panel">

        {/* Branding */}

        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

          <div className="flex items-center gap-3">

            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-outline bg-accent-muted">

              <Terminal
                className="h-5 w-5 text-accent"
                strokeWidth={1.8}
              />

            </div>

            <div>

              <h1 className="text-[17px] font-semibold tracking-tight text-foreground">
                codesentinel
                <span className="text-accent">.</span>
              </h1>

              <p className="font-mono text-[10px] text-muted">
                v0.1.0
              </p>

            </div>

          </div>

          {/* Environment indicator */}

          <div className="flex items-center gap-2">

            <span className="h-1.5 w-1.5 rounded-full bg-accent" />

            <span className="text-xs text-muted">
              Local mode
            </span>

          </div>

        </div>

        {/* Navigation tabs */}

        <nav
          aria-label="Workspace navigation"
          className="border-t border-outline"
        >

          <div className="mx-auto flex max-w-[1600px] items-center gap-6 px-4 sm:px-6 lg:px-8">

            <button
              type="button"
              aria-pressed={activePage === 'code'}
              onClick={() => setActivePage('code')}
              className={navigationClass('code')}
            >

              <Code2
                className="h-4 w-4"
                strokeWidth={1.8}
              />

              Code review

            </button>

            <button
              type="button"
              aria-pressed={activePage === 'repository'}
              onClick={openRepository}
              className={navigationClass('repository')}
            >

              <GitBranch
                className="h-4 w-4"
                strokeWidth={1.8}
              />

              Repositories

            </button>

            <div className="ml-auto hidden font-mono text-[11px] text-muted md:block">
              analysis workspace
            </div>

          </div>

        </nav>

      </header>

      {/* Workspace content */}

      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 lg:px-8">

        <div className="flex items-center gap-2 text-xs text-muted">

          <span>Workspace</span>

          <span className="text-subtle">/</span>

          <span className="text-foreground">
            {activePage === 'code'
              ? 'Code review'
              : 'Repositories'}
          </span>

        </div>

      </div>

      {/* Single code review */}

      <div hidden={activePage !== 'code'}>
        <Dashboard />
      </div>

      {/* Repository review */}

      {repositoryVisited && (
        <div hidden={activePage !== 'repository'}>
          <RepositoryDashboard />
        </div>
      )}

    </div>
  )
}
