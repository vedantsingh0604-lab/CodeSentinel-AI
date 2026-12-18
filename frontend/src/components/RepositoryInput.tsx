
import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  GitBranch,
  Play,
  Loader2,
  Info,
  AlertCircle,
} from 'lucide-react'

interface RepositoryInputProps {
  onAnalyze: (url: string, maxFiles: number) => void
  loading: boolean
}

export default function RepositoryInput({
  onAnalyze,
  loading,
}: RepositoryInputProps) {

  const [url, setUrl] = useState('')
  const [maxFiles, setMaxFiles] = useState(2)
  const [error, setError] = useState('')

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (loading) return

    const cleanUrl = url.trim().replace(/\/+$/, '')

    const githubPattern =
      /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/

    if (!githubPattern.test(cleanUrl)) {
      setError(
        'Please enter a valid GitHub repository URL.'
      )
      return
    }

    setError('')
    onAnalyze(cleanUrl, maxFiles)
  }

  return (
    <section className="workspace-panel overflow-hidden">

      {/* Configuration header */}

      <div className="flex items-center gap-2 border-b border-outline px-4 py-3">

        <GitBranch
          className="h-4 w-4 text-accent"
          strokeWidth={1.7}
        />

        <h2 className="text-[13px] font-medium text-foreground">
          Repository configuration
        </h2>

      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 p-4 sm:p-5"
      >

        {/* Repository URL */}

        <div>

          <label
            htmlFor="repository-url"
            className="mb-2 block text-xs font-medium text-foreground"
          >
            Repository URL
          </label>

          <div className="relative">

            <GitBranch
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
              strokeWidth={1.6}
            />

            <input
              id="repository-url"
              type="url"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value)
                setError('')
              }}
              placeholder="https://github.com/owner/repository"
              disabled={loading}
              required
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(error)}
              aria-describedby={
                error
                  ? 'repository-url-error'
                  : undefined
              }
              className="workspace-input pl-10 font-mono disabled:opacity-50"
            />

          </div>

          <p className="mt-2 text-[11px] text-muted">
            Public GitHub repositories only.
          </p>

        </div>

        {/* File limit */}

        <fieldset disabled={loading}>

          <legend className="mb-2 text-xs font-medium text-foreground">
            Maximum files to inspect
          </legend>

          <div className="grid max-w-md grid-cols-5 gap-2">

            {[1, 2, 5, 10, 20].map((count) => (

              <button
                key={count}
                type="button"
                disabled={loading}
                aria-pressed={maxFiles === count}
                onClick={() => setMaxFiles(count)}
                className={`rounded-md border px-3 py-2.5 font-mono text-xs font-medium transition-colors disabled:opacity-50 ${
                  maxFiles === count
                    ? 'border-accent/60 bg-accent-muted text-accent'
                    : 'border-outline bg-workspace text-muted hover:bg-panel-hover hover:text-foreground'
                }`}
              >
                {count}
              </button>

            ))}

          </div>

          <p className="mt-2 font-mono text-[11px] text-muted">
            File limit: {maxFiles}
          </p>

        </fieldset>

        {/* Analysis information */}

        <div className="flex items-start gap-2 border-l-2 border-outline pl-3">

          <Info
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted"
            strokeWidth={1.7}
          />

          <p className="text-xs leading-relaxed text-muted">
            Analysis time depends on the number and size
            of selected files. Larger scans require
            more local inference time.
          </p>

        </div>

        {/* Validation error */}

        {error && (

          <div
            id="repository-url-error"
            role="alert"
            className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger/5 p-3 text-xs text-danger"
          >

            <AlertCircle
              className="h-4 w-4 shrink-0"
              strokeWidth={1.7}
            />

            {error}

          </div>

        )}

        {/* Analysis controls */}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-outline pt-4">

          <div className="space-y-1">

            <p className="text-xs font-medium text-foreground">
              Analysis engine
            </p>

            <p className="font-mono text-[11px] text-muted">
              Qwen / Ruff / Bandit
            </p>

            <p className="text-[10px] text-muted">
              Static analysis for Python files
            </p>

          </div>

          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="workspace-button"
          >

            {loading ? (

              <>

                <Loader2
                  className="h-4 w-4 animate-spin"
                />

                Analyzing...

              </>

            ) : (

              <>

                <Play
                  className="h-4 w-4"
                  strokeWidth={1.8}
                />

                Inspect repository

              </>

            )}

          </button>

        </div>

      </form>

    </section>
  )
}
