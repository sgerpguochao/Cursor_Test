import { Bot, Code, BookOpen, Lightbulb, Languages } from 'lucide-react'
import useChatStore from '../store/chatStore'

const EXAMPLES = [
  {
    icon: Code,
    title: '写一个 Python 函数',
    prompt: '写一个 Python 函数，实现快速排序算法，并解释其时间复杂度。',
  },
  {
    icon: BookOpen,
    title: '解释一个概念',
    prompt: '请用简单的语言解释什么是量子计算，以及它与传统计算机的区别。',
  },
  {
    icon: Lightbulb,
    title: '头脑风暴',
    prompt: '我想开发一个提升工作效率的工具，请给我 5 个创意方向。',
  },
  {
    icon: Languages,
    title: '翻译与润色',
    prompt: '请将这段话翻译成英文并润色：人工智能正在改变我们的生活方式，从智能助手到自动驾驶，AI 无处不在。',
  },
]

export default function WelcomePage() {
  const sendMessage = useChatStore((s) => s.sendMessage)

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 md:px-6 py-8 md:py-12">
      {/* Logo */}
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center mb-6 shadow-lg">
        <Bot size={32} className="text-white" />
      </div>

      <h1 className="text-2xl font-semibold text-gray-100 mb-2">
        How can I help you today?
      </h1>
      <p className="text-gray-500 text-sm mb-10">
        选择下方示例或直接输入你的问题
      </p>

      {/* Example cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl w-full">
        {EXAMPLES.map((ex, i) => {
          const Icon = ex.icon
          return (
            <button
              key={i}
              onClick={() => sendMessage(ex.prompt)}
              className="flex items-start gap-3 p-4 rounded-xl border border-gray-700
                         bg-gray-800/50 hover:bg-gray-700/60 hover:border-gray-600
                         transition-all text-left group"
            >
              <div className="shrink-0 w-8 h-8 rounded-lg bg-gray-700 group-hover:bg-gray-600 flex items-center justify-center transition-colors">
                <Icon size={16} className="text-gray-400 group-hover:text-gray-200" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-200 mb-1">{ex.title}</h3>
                <p className="text-xs text-gray-500 line-clamp-2">{ex.prompt}</p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
