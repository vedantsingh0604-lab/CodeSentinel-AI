
import { Cpu } from 'lucide-react'

export default function Header() {
  return (
    <section className="border-b border-outline bg-workspace">

      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">

        {/* Page heading */}

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="space-y-2">

            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Code review
            </h2>

            <p className="max-w-xl text-[13px] leading-relaxed text-muted">
              Inspect source code for bugs, security issues
              and quality improvements.
            </p>

          </div>

          {/* Engine indicator */}

          <div className="flex items-center gap-2 rounded-md border border-outline bg-panel px-3 py-2">

            <Cpu
              className="h-4 w-4 text-accent"
              strokeWidth={1.7}
            />

            <span className="text-xs text-muted">
              Local engine
            </span>

          </div>

        </div>

        {/* Engine information */}

        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px]">

          <span className="text-subtle">
            ENGINE
          </span>

          <span className="text-foreground">
            Qwen 2.5 Coder
          </span>

          <span className="text-subtle">
            /
          </span>

          <span className="text-foreground">
            Ruff
          </span>

          <span className="text-subtle">
            /
          </span>

          <span className="text-foreground">
            Bandit
          </span>

        </div>

        <p className="mt-2 text-[11px] text-muted">
          Static analysis available for Python.
        </p>

      </div>

    </section>
  )
}

