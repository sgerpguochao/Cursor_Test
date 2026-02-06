import { useState, useRef } from 'react'
import { Copy, Check } from 'lucide-react'

// Recursively extract plain text from React children (handles rehype-highlight spans)
function extractText(node) {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (node.props && node.props.children != null) return extractText(node.props.children)
  return ''
}

export default function CodeBlock({ children, className, ...props }) {
  const [copied, setCopied] = useState(false)
  const codeRef = useRef(null)

  // Extract language from className (e.g., "hljs language-python")
  const match = /language-(\w+)/.exec(className || '')
  const language = match ? match[1] : ''

  const handleCopy = async () => {
    // Prefer reading from the rendered DOM element for accuracy
    const code = codeRef.current
      ? codeRef.current.textContent.replace(/\n$/, '')
      : extractText(children).replace(/\n$/, '')
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
      const textarea = document.createElement('textarea')
      textarea.value = code
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // Inline code (no language class)
  if (!className) {
    return (
      <code className="bg-gray-700/60 text-gray-100 px-1.5 py-0.5 rounded text-sm" {...props}>
        {children}
      </code>
    )
  }

  return (
    <div className="relative group my-3 rounded-lg overflow-hidden bg-gray-900 border border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800/80 border-b border-gray-700">
        <span className="text-xs text-gray-300 font-mono">{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-gray-100
                     transition-colors px-2 py-1 rounded hover:bg-gray-700"
        >
          {copied ? (
            <>
              <Check size={13} className="text-green-400" />
              <span className="text-green-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      {/* Code content */}
      <div className="overflow-x-auto">
        <code ref={codeRef} className={`${className} block px-4 py-3 text-sm leading-relaxed`} {...props}>
          {children}
        </code>
      </div>
    </div>
  )
}
