import { MessageSquare, Brain } from 'lucide-react'
import useChatStore from '../store/chatStore'

const models = [
  {
    id: 'deepseek-chat',
    label: '对话模式',
    desc: 'DeepSeek V3 - 快速对话',
    icon: MessageSquare,
    color: 'text-blue-400',
  },
  {
    id: 'deepseek-reasoner',
    label: '推理模式',
    desc: 'DeepSeek R1 - 深度推理',
    icon: Brain,
    color: 'text-purple-400',
  },
]

export default function ModelToggle() {
  const currentModel = useChatStore((s) => s.currentModel)
  const setModel = useChatStore((s) => s.setModel)
  const isStreaming = useChatStore((s) => s.isStreaming)

  return (
    <div className="flex flex-col items-center gap-1 py-3 px-4">
      <div className="flex items-center bg-gray-900 rounded-xl p-1 border border-gray-700">
        {models.map((m) => {
          const Icon = m.icon
          const isActive = currentModel === m.id
          return (
            <button
              key={m.id}
              onClick={() => !isStreaming && setModel(m.id)}
              disabled={isStreaming}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                         transition-all duration-200 disabled:cursor-not-allowed
                         ${isActive
                           ? 'bg-gray-700 text-gray-100 shadow-sm'
                           : 'text-gray-500 hover:text-gray-300'
                         }`}
            >
              <Icon size={15} className={isActive ? m.color : ''} />
              <span>{m.label}</span>
            </button>
          )
        })}
      </div>
      {/* Model description */}
      <p className="text-xs text-gray-500">
        {models.find((m) => m.id === currentModel)?.desc}
      </p>
    </div>
  )
}
