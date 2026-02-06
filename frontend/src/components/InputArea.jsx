import { SendHorizonal, Square } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import useChatStore from '../store/chatStore'

export default function InputArea() {
  const [input, setInput] = useState('')
  const textareaRef = useRef(null)
  const isStreaming = useChatStore((s) => s.isStreaming)
  const sendMessage = useChatStore((s) => s.sendMessage)
  const stopGenerating = useChatStore((s) => s.stopGenerating)

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      const newHeight = Math.min(el.scrollHeight, 150) // max ~6 lines
      el.style.height = newHeight + 'px'
    }
  }, [input])

  // 监听聚焦输入框事件（新建会话时触发）
  useEffect(() => {
    const handleFocusInput = () => {
      if (textareaRef.current) {
        setTimeout(() => {
          textareaRef.current?.focus()
        }, 100)
      }
    }
    
    window.addEventListener('focusInput', handleFocusInput)
    return () => {
      window.removeEventListener('focusInput', handleFocusInput)
    }
  }, [])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || isStreaming) return
    sendMessage(trimmed)
    setInput('')
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-gray-700 bg-gray-800 px-4 py-3 md:px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-end gap-2 bg-gray-700 rounded-xl px-4 py-2.5 border border-gray-600 focus-within:border-gray-500 focus-within:ring-2 focus-within:ring-gray-600 transition-all">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isStreaming}
            placeholder="Send a message..."
            rows={1}
            className="flex-1 bg-transparent text-gray-100 placeholder-gray-500
                       resize-none outline-none text-sm leading-6
                       disabled:opacity-50 disabled:cursor-not-allowed"
          />

          {isStreaming ? (
            <button
              onClick={stopGenerating}
              className="shrink-0 p-2 rounded-lg bg-gray-600 text-gray-200
                         hover:bg-gray-500 transition-colors"
              title="Stop generating"
            >
              <Square size={16} fill="currentColor" />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="shrink-0 p-2 rounded-lg bg-blue-600 text-white
                         hover:bg-blue-500 transition-colors
                         disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
              title="Send message"
            >
              <SendHorizonal size={16} />
            </button>
          )}
        </div>
        <p className="text-center text-xs text-gray-600 mt-2">
          DeepSeek models may produce inaccurate information.
        </p>
      </div>
    </div>
  )
}
