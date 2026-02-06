/**
 * API 服务层 - 与后端通信
 */

const API_BASE = '/api'

/**
 * 发送消息（流式）
 * @param {Array} messages - 消息列表 [{role, content, reasoning_content?}]
 * @param {string} model - 模型名称 'deepseek-chat' | 'deepseek-reasoner'
 * @param {string|null} conversationId - 会话ID
 * @param {Object} callbacks - 回调函数
 * @param {Function} callbacks.onThinking - 思考过程回调 (token) => void
 * @param {Function} callbacks.onContent - 内容回调 (token) => void
 * @param {Function} callbacks.onDone - 完成回调 () => void
 * @param {Function} callbacks.onError - 错误回调 (error) => void
 * @returns {AbortController} 用于取消请求
 */
export async function sendMessage(messages, model, conversationId, { onThinking, onContent, onDone, onError }) {
  const abortController = new AbortController()

  try {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        model,
        conversation_id: conversationId || null,
      }),
      signal: abortController.signal,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Request failed' }))
      throw new Error(error.detail || `HTTP ${response.status}`)
    }

    // 解析 SSE 流
    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const text = decoder.decode(value, { stream: true })
      const lines = text.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))

            if (data.type === 'thinking' && onThinking) {
              onThinking(data.content)
            } else if (data.type === 'content' && onContent) {
              onContent(data.content)
            } else if (data.type === 'done' && onDone) {
              onDone()
              return abortController
            } else if (data.type === 'error' && onError) {
              throw new Error(data.error || 'Unknown error')
            }
          } catch (e) {
            console.error('Failed to parse SSE data:', e, line)
          }
        }
      }
    }

    // 如果没有收到 done 事件，手动调用
    if (onDone) {
      onDone()
    }

    return abortController
  } catch (error) {
    if (error.name === 'AbortError') {
      // 请求被取消，不调用 onError
      return abortController
    }
    if (onError) {
      onError(error)
    } else {
      console.error('sendMessage error:', error)
    }
    return abortController
  }
}

/**
 * 获取会话列表
 * @returns {Promise<Array>} 会话列表
 */
export async function fetchConversations() {
  const response = await fetch(`${API_BASE}/conversations`)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}

/**
 * 创建新会话
 * @param {string} model - 模型名称
 * @returns {Promise<Object>} 会话对象
 */
export async function createConversation(model = 'deepseek-chat') {
  const response = await fetch(`${API_BASE}/conversations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model }),
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}

/**
 * 获取会话详情（含思考过程）
 * @param {string} conversationId - 会话ID
 * @returns {Promise<Object>} 会话对象
 */
export async function fetchConversation(conversationId) {
  const response = await fetch(`${API_BASE}/conversations/${conversationId}`)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}

/**
 * 删除会话
 * @param {string} conversationId - 会话ID
 * @returns {Promise<Object>}
 */
export async function deleteConversation(conversationId) {
  const response = await fetch(`${API_BASE}/conversations/${conversationId}`, {
    method: 'DELETE',
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}

/**
 * 更新会话标题
 * @param {string} conversationId - 会话ID
 * @param {string} title - 新标题
 * @returns {Promise<Object>} 更新后的会话对象
 */
export async function updateConversationTitle(conversationId, title) {
  const response = await fetch(`${API_BASE}/conversations/${conversationId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}
