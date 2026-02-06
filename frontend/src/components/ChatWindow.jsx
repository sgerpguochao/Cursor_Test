import { useRef, useEffect } from 'react'
import useChatStore from '../store/chatStore'
import MessageBubble from './MessageBubble'
import InputArea from './InputArea'
import ModelToggle from './ModelToggle'
import WelcomePage from './WelcomePage'
import ErrorToast from './ErrorToast'
import LoadingSpinner from './LoadingSpinner'

export default function ChatWindow() {
  const messages = useChatStore((s) => s.messages)
  const isStreaming = useChatStore((s) => s.isStreaming)
  const error = useChatStore((s) => s.error)
  const isLoading = useChatStore((s) => s.isLoading)
  const clearError = useChatStore((s) => s.clearError)
  const sendMessage = useChatStore((s) => s.sendMessage)
  const messagesEndRef = useRef(null)

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isStreaming])

  const hasMessages = messages.length > 0

  // 获取最后一条用户消息用于重试
  const getLastUserMessage = () => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        return messages[i].content
      }
    }
    return null
  }

  const handleRetry = () => {
    const lastMessage = getLastUserMessage()
    if (lastMessage) {
      clearError()
      sendMessage(lastMessage)
    }
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-800 min-w-0">
      {/* Model Toggle - always visible at top */}
      <ModelToggle />

      {/* Loading indicator */}
      {isLoading && !hasMessages && (
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size={24} className="text-gray-400" />
        </div>
      )}

      {/* Messages area */}
      {hasMessages ? (
        <div className="flex-1 overflow-y-auto px-4 py-4 md:py-0">
          <div className="max-w-3xl mx-auto">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      ) : !isLoading ? (
        <WelcomePage />
      ) : null}

      {/* Input area - always at bottom */}
      <InputArea />

      {/* Error Toast */}
      {error && (
        <ErrorToast
          error={error}
          onRetry={handleRetry}
          onDismiss={clearError}
        />
      )}
    </div>
  )
}
