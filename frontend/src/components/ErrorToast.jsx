import { X, AlertCircle, RefreshCw } from 'lucide-react'
import { useState } from 'react'

export default function ErrorToast({ error, onRetry, onDismiss }) {
  const [isVisible, setIsVisible] = useState(true)

  const handleDismiss = () => {
    setIsVisible(false)
    setTimeout(() => {
      onDismiss?.()
    }, 300)
  }

  if (!isVisible) return null

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 animate-slide-up">
      <div className="bg-red-900/90 border border-red-700 rounded-lg shadow-lg px-4 py-3 max-w-md w-full flex items-start gap-3">
        <AlertCircle size={20} className="text-red-400 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-red-200 mb-1">请求失败</p>
          <p className="text-xs text-red-300">{error || 'AI 服务暂时不可用，请稍后重试'}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onRetry && (
            <button
              onClick={onRetry}
              className="p-1.5 rounded hover:bg-red-800 transition-colors"
              title="重试"
            >
              <RefreshCw size={16} className="text-red-400" />
            </button>
          )}
          <button
            onClick={handleDismiss}
            className="p-1.5 rounded hover:bg-red-800 transition-colors"
            title="关闭"
          >
            <X size={16} className="text-red-400" />
          </button>
        </div>
      </div>
    </div>
  )
}
