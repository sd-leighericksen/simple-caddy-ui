import { useState, useCallback } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { json } from '@codemirror/lang-json'
import { vscodeDark } from '@uiw/codemirror-theme-vscode'
import { Copy, Play, WrapText } from 'lucide-react'

export default function JsonEditor({ config, onChange, onApply, onStatusMsg }) {
  const [value, setValue] = useState(() => JSON.stringify(config, null, 2))
  const [parseError, setParseError] = useState(null)

  // Sync from config when tab switches in
  const handleFocus = useCallback(() => {
    setValue(JSON.stringify(config, null, 2))
  }, [config])

  const handleChange = useCallback((val) => {
    setValue(val)
    try {
      const parsed = JSON.parse(val)
      setParseError(null)
      onChange(parsed)
    } catch (e) {
      setParseError(e.message)
    }
  }, [onChange])

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(value)
      setValue(JSON.stringify(parsed, null, 2))
      setParseError(null)
    } catch (e) {
      setParseError(e.message)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(value).then(() => {
      onStatusMsg('success', 'JSON copied to clipboard.')
    })
  }

  const handleApply = () => {
    if (parseError) {
      onStatusMsg('error', 'Fix JSON syntax errors before applying.')
      return
    }
    try {
      const parsed = JSON.parse(value)
      onApply(parsed)
    } catch (e) {
      onStatusMsg('error', `Invalid JSON: ${e.message}`)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-5 py-2.5 bg-surface border-b border-border flex-shrink-0">
        <button
          onClick={handleFormat}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md
                     bg-surface2 border border-border text-slate-400
                     hover:bg-surface3 hover:text-slate-300 transition-all"
        >
          <WrapText size={12} /> Format
        </button>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md
                     bg-surface2 border border-border text-slate-400
                     hover:bg-surface3 hover:text-slate-300 transition-all"
        >
          <Copy size={12} /> Copy
        </button>
        <button
          onClick={handleApply}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md
                     bg-accent/15 border border-accent/25 text-accent-hover
                     hover:bg-accent hover:text-white hover:border-accent transition-all"
        >
          <Play size={12} /> Apply from Editor
        </button>
        <div className="ml-auto flex items-center gap-2">
          {parseError ? (
            <span className="text-xs text-red-400 font-mono max-w-xs truncate" title={parseError}>
              ✗ {parseError}
            </span>
          ) : (
            <span className="text-xs text-emerald-500">✓ Valid JSON</span>
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden" onFocus={handleFocus}>
        <CodeMirror
          value={value}
          height="100%"
          theme={vscodeDark}
          extensions={[json()]}
          onChange={handleChange}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            bracketMatching: true,
            closeBrackets: true,
            indentOnInput: true,
          }}
          style={{ height: '100%' }}
        />
      </div>
    </div>
  )
}
