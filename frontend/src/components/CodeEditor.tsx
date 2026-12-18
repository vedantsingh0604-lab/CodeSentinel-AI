
import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'

import type {
  OnMount,
  BeforeMount,
} from '@monaco-editor/react'

import type { Issue } from '../types/review'

import {
  FileCode,
  Play,
  LoaderCircle,
  Copy,
  Check,
  Trash2,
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

const filenames: Record<string, string> = {
  python: 'main.py',
  javascript: 'main.js',
  typescript: 'main.ts',
  java: 'Main.java',
  cpp: 'main.cpp',
  c: 'main.c',
  go: 'main.go',
  rust: 'main.rs',
}

const languages = [
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
]

/* Custom Monaco theme */

const defineEditorTheme: BeforeMount = (monaco) => {
  monaco.editor.defineTheme('codesentinel-graphite', {
    base: 'vs-dark',
    inherit: true,

    rules: [
      {
        token: '',
        foreground: 'E7E9E3',
      },
      {
        token: 'comment',
        foreground: '858E80',
        fontStyle: 'italic',
      },
      {
        token: 'keyword',
        foreground: 'C5A8D5',
      },
      {
        token: 'string',
        foreground: 'A3C47B',
      },
      {
        token: 'number',
        foreground: 'D6B36A',
      },
      {
        token: 'type',
        foreground: '8FAAB8',
      },
      {
        token: 'type.identifier',
        foreground: '8FAAB8',
      },
      {
        token: 'function',
        foreground: 'B4CE86',
      },
      {
        token: 'identifier',
        foreground: 'E7E9E3',
      },
      {
        token: 'delimiter',
        foreground: '969E91',
      },
      {
        token: 'operator',
        foreground: 'C5A8D5',
      },
      {
        token: 'constant',
        foreground: 'D6B36A',
      },
      {
        token: 'variable.predefined',
        foreground: '8FAAB8',
      },
    ],

    colors: {
      'editor.background': '#1C1E1B',
      'editor.foreground': '#E7E9E3',

      'editorLineNumber.foreground': '#747D70',
      'editorLineNumber.activeForeground': '#B4CE86',

      'editorCursor.foreground': '#B4CE86',

      'editor.selectionBackground': '#B4CE8633',
      'editor.inactiveSelectionBackground': '#B4CE861A',
      'editor.selectionHighlightBackground': '#B4CE861A',

      'editor.lineHighlightBackground': '#252924',
      'editor.lineHighlightBorder': '#252924',

      'editorIndentGuide.background1': '#30352E',
      'editorIndentGuide.activeBackground1': '#596451',

      'editorBracketMatch.background': '#B4CE8620',
      'editorBracketMatch.border': '#B4CE86',

      'editorGutter.background': '#1C1E1B',

      'editorError.foreground': '#D97777',
      'editorWarning.foreground': '#D6B36A',
      'editorInfo.foreground': '#8FAAB8',

      'editorHoverWidget.background': '#222521',
      'editorHoverWidget.border': '#373C35',
      'editorHoverWidget.foreground': '#E7E9E3',

      'editorSuggestWidget.background': '#222521',
      'editorSuggestWidget.border': '#373C35',
      'editorSuggestWidget.foreground': '#E7E9E3',
      'editorSuggestWidget.selectedBackground': '#303B27',
      'editorSuggestWidget.highlightForeground': '#B4CE86',

      'editorWidget.background': '#222521',
      'editorWidget.border': '#373C35',

      'scrollbarSlider.background': '#41483D66',
      'scrollbarSlider.hoverBackground': '#59645199',
      'scrollbarSlider.activeBackground': '#596451',

      'editorOverviewRuler.border': '#1C1E1B',
    },
  })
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

  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState('')

  const [editorContext, setEditorContext] = useState<{
    editor: Parameters<OnMount>[0]
    monaco: Parameters<OnMount>[1]
  } | null>(null)

  const handleEditorMount: OnMount = (editor, monaco) => {
    setEditorContext({ editor, monaco })
  }

  /* Preserve existing issue markers */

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

        source: 'CodeSentinel',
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

  /* Copy source code */

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)

      setCopied(true)
      setCopyError('')

    } catch {
      setCopyError('Unable to copy source code.')
    }
  }

  useEffect(() => {
    if (!copied) return

    const timer = window.setTimeout(() => {
      setCopied(false)
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [copied])

  const lineCount = code
    ? code.split('\n').length
    : 0

  return (
    <section className="workspace-panel overflow-hidden">

      {/* Editor toolbar */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline px-3 py-3">

        {/* Filename */}

        <div className="flex items-center gap-2">

          <FileCode
            className="h-4 w-4 text-accent"
            strokeWidth={1.7}
          />

          <span className="font-mono text-xs text-foreground">
            {filenames[language] || 'source.txt'}
          </span>

        </div>

        {/* Editor controls */}

        <div className="flex items-center gap-2">

          <select
            aria-label="Programming language"
            value={language}
            disabled={loading}
            onChange={(e) =>
              onLanguageChange(e.target.value)
            }
            className="rounded-md border border-outline bg-workspace px-2.5 py-1.5 text-xs text-foreground disabled:opacity-50"
          >

            {languages.map((item) => (
              <option
                key={item.value}
                value={item.value}
              >
                {item.label}
              </option>
            ))}

          </select>

          <span className="mx-1 h-5 w-px bg-outline" />

          {/* Copy button */}

          <button
            type="button"
            title="Copy source code"
            aria-label="Copy source code"
            disabled={!code}
            onClick={handleCopy}
            className="rounded p-1.5 text-muted transition-colors hover:bg-panel-hover hover:text-foreground disabled:opacity-40"
          >

            {copied ? (
              <Check className="h-4 w-4 text-accent" />
            ) : (
              <Copy
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            )}

          </button>

          {/* Clear button */}

          <button
            type="button"
            title="Clear editor"
            aria-label="Clear editor"
            disabled={loading || !code}
            onClick={() => onCodeChange('')}
            className="rounded p-1.5 text-muted transition-colors hover:bg-danger/10 hover:text-danger disabled:opacity-40"
          >

            <Trash2
              className="h-4 w-4"
              strokeWidth={1.7}
            />

          </button>

        </div>

      </div>

      {copyError && (
        <p
          role="alert"
          className="border-b border-outline px-3 py-2 text-xs text-danger"
        >
          {copyError}
        </p>
      )}

      {/* Monaco editor */}

      <Editor
        height="450px"
        language={language}
        value={code}
        theme="codesentinel-graphite"
        beforeMount={defineEditorTheme}
        onMount={handleEditorMount}
        onChange={(value) =>
          onCodeChange(value ?? '')
        }
        loading={
          <span className="font-mono text-xs text-muted">
            Loading editor...
          </span>
        }
        options={{
          fontSize: 13,
          fontFamily:
            '"SF Mono", Menlo, Monaco, Consolas, monospace',

          fontLigatures: false,
          lineHeight: 23,

          minimap: {
            enabled: false,
          },

          automaticLayout: true,
          scrollBeyondLastLine: false,

          wordWrap: 'on',
          tabSize: 4,
          insertSpaces: true,

          lineNumbers: 'on',
          lineNumbersMinChars: 3,

          folding: true,
          glyphMargin: false,

          renderLineHighlight: 'line',

          smoothScrolling: true,

          cursorBlinking: 'blink',
          cursorStyle: 'line',
          cursorWidth: 2,

          padding: {
            top: 14,
            bottom: 14,
          },

          scrollbar: {
            verticalScrollbarSize: 7,
            horizontalScrollbarSize: 7,
          },

          readOnly: loading,
        }}
      />

      {/* Editor status bar */}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline bg-workspace px-3 py-2 font-mono text-[10px] text-muted">

        <div className="flex items-center gap-3">

          <span>
            {lineCount} lines
          </span>

          <span className="text-subtle">|</span>

          <span>
            Spaces: 4
          </span>

        </div>

        <div className="flex items-center gap-3">

          <span>
            {language}
          </span>

          <span className="text-subtle">|</span>

          <span>
            {loading ? 'Read-only' : 'Editable'}
          </span>

        </div>

      </div>

      {/* Analysis controls */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline px-3 py-3">

        <div className="space-y-1">

          <p className="text-[11px] font-medium text-foreground">

            {language === 'python'
              ? 'Hybrid analysis'
              : 'AI analysis'}

          </p>

          <p className="font-mono text-[10px] text-muted">

            {language === 'python'
              ? 'Qwen / Ruff / Bandit'
              : 'Qwen 2.5 Coder'}

          </p>

        </div>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={loading || !code.trim()}
          className="workspace-button"
        >

          {loading ? (

            <>

              <LoaderCircle
                size={15}
                className="animate-spin"
              />

              Analyzing...

            </>

          ) : (

            <>

              <Play
                size={15}
                strokeWidth={1.8}
              />

              Run analysis

            </>

          )}

        </button>

      </div>

    </section>
  )
}
