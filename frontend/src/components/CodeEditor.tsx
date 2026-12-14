
import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'
import type { OnMount } from '@monaco-editor/react'
import type { Issue } from '../types/review'

import {
  Code2,
  ScanSearch,
  LoaderCircle,
} from 'lucide-react'

interface Props {
  code: string
  language: string
  loading: boolean
  issues: Issue[]
  onCodeChange: (code: string) => void
  onLanguageChange: (language: string) => void
  onAnalyze: () => void
}

export default function CodeEditor({
  code,
  language,
  loading,
  issues,
  onCodeChange,
  onLanguageChange,
  onAnalyze,
}: Props) {

  const [editorContext, setEditorContext] = useState<{
    editor: Parameters<OnMount>[0]
    monaco: Parameters<OnMount>[1]
  } | null>(null)

  const handleEditorMount: OnMount = (editor, monaco) => {
    setEditorContext({ editor, monaco })
  }

  useEffect(() => {
    if (!editorContext) return

    const { editor, monaco } = editorContext
    const model = editor.getModel()

    if (!model) return

    const markers = issues
      .filter(issue =>
        Number.isInteger(issue.line) &&
        issue.line >= 1 &&
        issue.line <= model.getLineCount()
      )
      .map(issue => ({
        startLineNumber: issue.line,
        endLineNumber: issue.line,
        startColumn: 1,
        endColumn: model.getLineMaxColumn(issue.line),

        message: `${issue.description}\n\nSuggestion: ${issue.suggestion}`,

        severity:
          issue.severity === 'critical' ||
          issue.severity === 'high'
            ? monaco.MarkerSeverity.Error
            : issue.severity === 'medium'
              ? monaco.MarkerSeverity.Warning
              : monaco.MarkerSeverity.Info,

        source: 'CodeSentinel AI',
      }))

    monaco.editor.setModelMarkers(
      model,
      'codesentinel',
      markers
    )

    return () => {
      if (!model.isDisposed()) {
        monaco.editor.setModelMarkers(
          model,
          'codesentinel',
          []
        )
      }
    }

  }, [issues, code, language, editorContext])

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111827]">

      <div className="flex items-center justify-between border-b border-slate-800 p-4">

        <div className="flex items-center gap-2">

          <Code2 className="text-indigo-400" />

          <h2 className="font-semibold text-white">
            Source Code
          </h2>

        </div>

        <select
          value={language}
          disabled={loading}
          onChange={(e) =>
            onLanguageChange(e.target.value)
          }
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
        >
          <option value="python">Python</option>
          <option value="javascript">JavaScript</option>
          <option value="typescript">TypeScript</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
          <option value="c">C</option>
          <option value="go">Go</option>
          <option value="rust">Rust</option>
        </select>

      </div>

      <Editor
        height="450px"
        language={language}
        value={code}
        theme="vs-dark"
        onMount={handleEditorMount}
        onChange={(value) =>
          onCodeChange(value ?? '')
        }
        options={{
          fontSize: 14,
          minimap: { enabled: false },
          automaticLayout: true,
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          padding: { top: 16 },
          readOnly: loading,
        }}
      />

      <div className="border-t border-slate-800 p-4">

        <button
          onClick={onAnalyze}
          disabled={loading || !code.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={20}
                className="animate-spin"
              />
              Analyzing Code...
            </>
          ) : (
            <>
              <ScanSearch size={20} />
              Analyze Code
            </>
          )}
        </button>

        <p className="mt-3 text-center text-xs text-slate-500">
          {language === 'python'
            ? 'Powered by Qwen AI, Ruff and Bandit'
            : 'AI-only analysis for this language'}
        </p>

      </div>

    </section>
  )
}
