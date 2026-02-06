import { useState } from 'react'
import { ChevronDown, ChevronUp, Brain } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function ThinkingBlock({ content, isThinking, thinkingStartTime, thinkingEndTime, defaultCollapsed = false }) {
  // 历史消息中的思考过程默认折叠，流式输出中的默认展开
  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  // Calculate duration
  const getDuration = () => {
    if (!thinkingStartTime) return null
    const endTime = thinkingEndTime || Date.now()
    const seconds = Math.round((endTime - thinkingStartTime) / 1000)
    return `${seconds}s`
  }

  const duration = getDuration()

  return (
    <div className="mb-3">
      {/* Header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center gap-2 text-sm w-full text-left group"
      >
        <Brain size={14} className="text-purple-400 shrink-0" />

        {isThinking ? (
          <span className="flex items-center gap-2 text-purple-300">
            <span>正在思考</span>
            <span className="thinking-pulse">
              <span className="inline-block w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse" />
              <span className="inline-block w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse [animation-delay:0.2s] ml-0.5" />
              <span className="inline-block w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse [animation-delay:0.4s] ml-0.5" />
            </span>
          </span>
        ) : (
          <span className="text-gray-300">
            思考过程
            {duration && (
              <span className="ml-2 text-gray-400 text-xs">{duration}</span>
            )}
          </span>
        )}

        <span className="ml-auto text-gray-400 group-hover:text-gray-300 transition-colors">
          {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </span>
      </button>

      {/* Content */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out
                     ${collapsed ? 'max-h-0 opacity-0' : 'max-h-[2000px] opacity-100'}`}
      >
        <div className="mt-2 pl-4 border-l-2 border-purple-500/30 bg-purple-500/5 rounded-r-lg py-2 pr-3">
          <div className="text-sm text-gray-200 leading-relaxed thinking-content">
            <Markdown remarkPlugins={[remarkGfm]}>
              {content || ''}
            </Markdown>
            {isThinking && (
              <span className="inline-block w-1.5 h-4 bg-purple-400/70 animate-pulse ml-0.5 align-middle" />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
