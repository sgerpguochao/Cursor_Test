import { X, Plus, MessageSquare } from 'lucide-react'
import { useEffect } from 'react'
import ConversationItem from './ConversationItem'
import useChatStore from '../store/chatStore'

export default function MobileSidebar({ isOpen, onClose }) {
  const conversations = useChatStore((s) => s.conversations)
  const currentConversationId = useChatStore((s) => s.currentConversationId)
  const loadConversations = useChatStore((s) => s.loadConversations)
  const createNewChat = useChatStore((s) => s.createNewChat)
  const selectConversation = useChatStore((s) => s.selectConversation)
  const deleteChat = useChatStore((s) => s.deleteChat)

  // 加载会话列表
  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  // 点击遮罩关闭
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  // 选择会话后关闭
  const handleSelect = (id) => {
    selectConversation(id)
    onClose()
  }

  // 新建会话后关闭
  const handleCreateNew = async () => {
    await createNewChat()
    onClose()
  }

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden animate-fade-in"
          onClick={handleOverlayClick}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full w-64 bg-gray-950 flex flex-col border-r border-gray-800 z-50 md:hidden transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-gray-800">
          <h2 className="text-sm font-semibold text-gray-100">Conversations</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-800 transition-colors"
            title="Close"
          >
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            onClick={handleCreateNew}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg
                       border border-gray-700 text-gray-200 hover:bg-gray-800
                       transition-colors text-sm font-medium"
          >
            <Plus size={16} />
            <span>New Chat</span>
          </button>
        </div>

        {/* Conversation List */}
        <nav className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-gray-600">
              <MessageSquare size={24} className="mb-2" />
              <span className="text-xs">No conversations yet</span>
            </div>
          ) : (
            conversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                isActive={conv.id === currentConversationId}
                onSelect={() => handleSelect(conv.id)}
                onDelete={() => deleteChat(conv.id)}
              />
            ))
          )}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-800">
          <div className="flex items-center gap-2 text-gray-500 text-xs">
            <MessageSquare size={14} />
            <span>云南水利水电技术学院</span>
          </div>
        </div>
      </aside>
    </>
  )
}
