import { create } from 'zustand'
import * as api from '../services/api'

const useChatStore = create((set, get) => ({
  // State
  conversations: [],
  currentConversationId: null,
  messages: [],
  isStreaming: false,
  currentModel: 'deepseek-chat',
  abortController: null,
  error: null,
  isLoading: false,

  // Actions
  setModel: (model) => set({ currentModel: model }),
  
  clearError: () => set({ error: null }),

  loadConversations: async () => {
    try {
      set({ isLoading: true, error: null })
      const convs = await api.fetchConversations()
      // 转换时间格式
      const formatted = convs.map((c) => ({
        id: c.id,
        title: c.title,
        model: c.model,
        createdAt: new Date(c.created_at).getTime(),
        updatedAt: new Date(c.updated_at).getTime(),
      }))
      set({ conversations: formatted, isLoading: false })
    } catch (error) {
      console.error('Failed to load conversations:', error)
      set({ error: 'Failed to load conversations', isLoading: false })
    }
  },

  createNewChat: async () => {
    try {
      set({ isLoading: true, error: null })
      const { currentModel } = get()
      const conv = await api.createConversation(currentModel)
      
      const newConv = {
        id: conv.id,
        title: conv.title,
        model: conv.model,
        createdAt: new Date(conv.created_at).getTime(),
        updatedAt: new Date(conv.updated_at).getTime(),
      }
      
      set((state) => ({
        conversations: [newConv, ...state.conversations],
        currentConversationId: newConv.id,
        messages: [],
        isLoading: false,
      }))
      
      // 触发输入框聚焦事件（通过自定义事件）
      window.dispatchEvent(new CustomEvent('focusInput'))
    } catch (error) {
      console.error('Failed to create conversation:', error)
      set({ error: 'Failed to create conversation', isLoading: false })
    }
  },

  selectConversation: async (id) => {
    try {
      const conv = await api.fetchConversation(id)
      
      // 转换消息格式
      const formattedMessages = conv.messages.map((msg, idx) => ({
        id: `msg-${id}-${idx}`,
        role: msg.role,
        content: msg.content,
        reasoning_content: msg.reasoning_content || null,
        isStreaming: false,
        thinkingComplete: !!msg.reasoning_content,
        thinkingStartTime: null,
        thinkingEndTime: null,
      }))
      
      set({
        currentConversationId: id,
        messages: formattedMessages,
      })
    } catch (error) {
      console.error('Failed to load conversation:', error)
    }
  },

  deleteChat: async (id) => {
    try {
      await api.deleteConversation(id)
      
      const { currentConversationId, loadConversations, selectConversation } = get()
      
      // 重新加载会话列表
      await loadConversations()
      
      // 如果删除的是当前会话，切换到第一个会话或清空
      if (currentConversationId === id) {
        const { conversations } = get()
        if (conversations.length > 0) {
          set({
            currentConversationId: conversations[0].id,
            messages: [],
          })
          // 加载新会话的消息
          await selectConversation(conversations[0].id)
        } else {
          set({
            currentConversationId: null,
            messages: [],
          })
        }
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error)
    }
  },

  stopGenerating: () => {
    const { abortController, messages } = get()
    if (abortController) {
      abortController.abort()
    }
    
    // 保留已接收的内容（thinking + content），只更新状态
    set((state) => ({
      isStreaming: false,
      abortController: null,
      messages: state.messages.map((m) =>
        m.isStreaming
          ? {
              ...m,
              isStreaming: false,
              thinkingComplete: m.reasoning_content !== null && m.reasoning_content !== '',
            }
          : m
      ),
    }))
  },

  sendMessage: async (content) => {
    const { isStreaming, currentModel, currentConversationId, messages } = get()
    if (isStreaming) return

    let conversationId = currentConversationId

    // 如果没有会话，先创建
    if (!conversationId) {
      try {
        const conv = await api.createConversation(currentModel)
        conversationId = conv.id
        
        const newConv = {
          id: conv.id,
          title: conv.title,
          model: conv.model,
          createdAt: new Date(conv.created_at).getTime(),
          updatedAt: new Date(conv.updated_at).getTime(),
        }
        
        set((state) => ({
          conversations: [newConv, ...state.conversations],
          currentConversationId: conversationId,
        }))
      } catch (error) {
        console.error('Failed to create conversation:', error)
        return
      }
    }

    // 检查是否是首条消息（用于自动标题）
    const isFirstMessage = messages.length === 0

    // 添加用户消息
    const userMsg = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content,
    }

    // 添加空的 assistant 消息
    const assistantMsg = {
      id: `msg-${Date.now()}-assistant`,
      role: 'assistant',
      content: '',
      reasoning_content: currentModel === 'deepseek-reasoner' ? '' : null,
      isStreaming: true,
      thinkingComplete: false,
      thinkingStartTime: currentModel === 'deepseek-reasoner' ? Date.now() : null,
      thinkingEndTime: null,
    }

    set((state) => ({
      messages: [...state.messages, userMsg, assistantMsg],
      isStreaming: true,
    }))

    // 准备消息列表（移除前轮的 reasoning_content）
    const messagesForAPI = [
      ...messages.map((m) => ({
        role: m.role,
        content: m.content,
        // 不包含 reasoning_content
      })),
      {
        role: 'user',
        content,
      },
    ]

    // 调用真实 API
    const abortController = await api.sendMessage(
      messagesForAPI,
      currentModel,
      conversationId,
      {
        onThinking: (token) => {
          set((state) => ({
            messages: state.messages.map((m) =>
              m.id === assistantMsg.id
                ? {
                    ...m,
                    reasoning_content: (m.reasoning_content || '') + token,
                  }
                : m
            ),
          }))
        },
        onContent: (token) => {
          set((state) => ({
            messages: state.messages.map((m) =>
              m.id === assistantMsg.id
                ? {
                    ...m,
                    content: m.content + token,
                  }
                : m
            ),
          }))
        },
        onDone: () => {
          set((state) => ({
            isStreaming: false,
            abortController: null,
            messages: state.messages.map((m) =>
              m.id === assistantMsg.id
                ? {
                    ...m,
                    isStreaming: false,
                    thinkingComplete: m.reasoning_content !== null,
                    thinkingEndTime: m.thinkingStartTime ? Date.now() : null,
                  }
                : m
            ),
          }))
          
          // 重新加载会话列表以更新标题（特别是首条消息后的自动标题）
          get().loadConversations()
        },
        onError: (error) => {
          console.error('Send message error:', error)
          set((state) => ({
            isStreaming: false,
            abortController: null,
            messages: state.messages.map((m) =>
              m.id === assistantMsg.id
                ? {
                    ...m,
                    isStreaming: false,
                    content: m.content || 'Error: Failed to get response',
                  }
                : m
            ),
          }))
        },
      }
    )

    set({ abortController })
  },
}))

export default useChatStore
