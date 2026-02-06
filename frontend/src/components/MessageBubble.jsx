import { Bot, User } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import CodeBlock from './CodeBlock'
import ThinkingBlock from './ThinkingBlock'

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user'
  const hasThinking = message.reasoning_content !== null && message.reasoning_content !== undefined
  const isThinking = hasThinking && !message.thinkingComplete && message.isStreaming

  return (
    <div className={`flex gap-3 py-4 px-2 md:px-0 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white
                     ${isUser ? 'bg-blue-600' : 'bg-purple-600'}`}
      >
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      {/* Message content */}
      <div className={`flex-1 min-w-0 ${isUser ? 'flex flex-col items-end' : ''}`}>
        {/* User message */}
        {isUser ? (
          <div className="bg-gray-700 rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[80%] inline-block">
            <p className="text-sm text-gray-100 whitespace-pre-wrap break-words">
              {message.content}
            </p>
          </div>
        ) : (
          <div className="max-w-full">
            {/* Thinking block */}
            {hasThinking && (
              <ThinkingBlock
                content={message.reasoning_content}
                isThinking={isThinking}
                thinkingStartTime={message.thinkingStartTime}
                thinkingEndTime={message.thinkingEndTime}
                defaultCollapsed={!isThinking && message.thinkingComplete}
              />
            )}

            {/* Assistant response */}
            <div className="prose-chat text-sm text-gray-100 leading-relaxed">
              <Markdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                  code({ children, className, node, ...rest }) {
                    // Check if it's a block code (has language class from highlight)
                    const isBlock = /language-/.test(className || '')
                    if (isBlock) {
                      return <CodeBlock className={className} {...rest}>{children}</CodeBlock>
                    }
                    return <CodeBlock {...rest}>{children}</CodeBlock>
                  },
                  // Style other elements
                  p({ children }) {
                    return <p className="mb-3 last:mb-0">{children}</p>
                  },
                  ul({ children }) {
                    return <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>
                  },
                  ol({ children }) {
                    return <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>
                  },
                  h1({ children }) {
                    return <h1 className="text-xl font-bold mb-3 mt-4 text-gray-100">{children}</h1>
                  },
                  h2({ children }) {
                    return <h2 className="text-lg font-bold mb-2 mt-3 text-gray-100">{children}</h2>
                  },
                  h3({ children }) {
                    return <h3 className="text-base font-bold mb-2 mt-3 text-gray-100">{children}</h3>
                  },
                  blockquote({ children }) {
                    return (
                      <blockquote className="border-l-3 border-gray-600 pl-3 my-3 text-gray-200 italic">
                        {children}
                      </blockquote>
                    )
                  },
                  table({ children }) {
                    return (
                      <div className="overflow-x-auto my-3">
                        <table className="border-collapse border border-gray-700 text-sm w-full">
                          {children}
                        </table>
                      </div>
                    )
                  },
                  th({ children }) {
                    return (
                      <th className="border border-gray-700 bg-gray-800 px-3 py-1.5 text-left font-medium text-gray-200">
                        {children}
                      </th>
                    )
                  },
                  td({ children }) {
                    return (
                      <td className="border border-gray-700 px-3 py-1.5 text-gray-200">{children}</td>
                    )
                  },
                  a({ children, href }) {
                    return (
                      <a href={href} className="text-blue-400 hover:text-blue-300 underline" target="_blank" rel="noreferrer">
                        {children}
                      </a>
                    )
                  },
                  strong({ children }) {
                    return <strong className="font-semibold text-gray-100">{children}</strong>
                  },
                }}
              >
                {message.content || ''}
              </Markdown>
              {/* Streaming cursor */}
              {message.isStreaming && message.content && !isThinking && (
                <span className="inline-block w-1.5 h-4 bg-gray-300 animate-pulse ml-0.5 align-middle" />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
