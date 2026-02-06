import { Trash2, MessageSquare, Brain } from 'lucide-react'
import { useState } from 'react'

export default function ConversationItem({ conversation, isActive, onSelect, onDelete }) {
  const [showDelete, setShowDelete] = useState(false)

  const isReasoner = conversation.model === 'deepseek-reasoner'

  return (
    <div
      className={`group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer
                   transition-colors text-sm
                   ${isActive
                     ? 'bg-gray-800 text-gray-100'
                     : 'text-gray-400 hover:bg-gray-900 hover:text-gray-200'
                   }`}
      onClick={onSelect}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      {/* Model icon */}
      <span className="shrink-0">
        {isReasoner ? (
          <Brain size={14} className="text-purple-400" />
        ) : (
          <MessageSquare size={14} className="text-blue-400" />
        )}
      </span>

      {/* Title */}
      <span className="flex-1 truncate">{conversation.title}</span>

      {/* Delete button */}
      {showDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          className="shrink-0 p-1 rounded text-gray-500 hover:text-red-400
                     hover:bg-gray-700 transition-colors"
          title="Delete conversation"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  )
}
