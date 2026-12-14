
import { ShieldCheck, Cpu } from 'lucide-react'

export default function Header() {
  return (
    <header className="border-b border-slate-800 bg-[#0d1424]">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-5">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-indigo-500/15 p-3">
            <ShieldCheck
              size={30}
              className="text-indigo-400"
            />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              CodeSentinel AI
            </h1>

            <p className="text-sm text-slate-400">
              Intelligent Code Review Platform
            </p>
          </div>

        </div>

        <div className="flex items-center gap-2 rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300">
          <Cpu size={16} />
          Local AI Engine
        </div>

      </div>
    </header>
  )
}
