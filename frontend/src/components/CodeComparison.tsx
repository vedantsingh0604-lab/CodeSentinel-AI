
import { DiffEditor } from '@monaco-editor/react'
import { GitCompareArrows } from 'lucide-react'

interface Props {
  originalCode: string
  improvedCode: string
  language: string
}

export default function CodeComparison({
  originalCode,
  improvedCode,
  language,
}: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111827]">

      <div className="flex items-center gap-3 border-b border-slate-800 p-5">

        <GitCompareArrows className="text-indigo-400" />

        <div>
          <h2 className="text-lg font-semibold text-white">
            Code Comparison
          </h2>

          <p className="text-sm text-slate-400">
            Compare original code with AI suggestions
          </p>
        </div>

      </div>

      <div className="grid grid-cols-2 border-b border-slate-800">

        <div className="p-3 text-center text-sm font-medium text-red-400">
          Original Code
        </div>

        <div className="p-3 text-center text-sm font-medium text-emerald-400">
          AI Improved Code
        </div>

      </div>

      <DiffEditor
        height="450px"
        language={language}
        original={originalCode}
        modified={improvedCode}
        theme="vs-dark"
        options={{
          readOnly: true,
          originalEditable: false,
          renderSideBySide: true,
          minimap: { enabled: false },
          automaticLayout: true,
          fontSize: 13,
          scrollBeyondLastLine: false,
        }}
      />

      <p className="border-t border-slate-800 p-4 text-xs text-yellow-400">
        AI-generated changes require manual review and testing.
      </p>

    </section>
  )
}
