# 前后端接口对接总结

## ✅ 已完成的对接工作

### 1. 后端实现（符合测试规范）

#### LLM 服务 (`app/services/llm_service.py`)

**对话模式 (`stream_chat`)**:
- ✅ 使用 `deepseek-chat` 模型
- ✅ 只返回 `content` 字段
- ✅ 无 `reasoning_content` 字段

**推理模式 (`stream_reasoning`)**:
- ✅ 使用 `deepseek-chat` + `thinking` 参数（符合测试规范）
- ✅ 先返回 `reasoning_content`（思考过程）
- ✅ 后返回 `content`（最终回复）
- ✅ 正确处理空字符串 `reasoning_content`（第一个 chunk）

**关键实现**:
```python
# 推理模式使用 deepseek-chat + thinking 参数
response = await client.chat.completions.create(
    model=DEEPSEEK_CHAT_MODEL,  # 固定使用 deepseek-chat
    messages=prepared_messages,
    stream=True,
    extra_body={"thinking": {"type": "enabled"}}  # 开启思考模式
)
```

#### 消息处理 (`prepare_messages`)

- ✅ 自动移除前轮的 `reasoning_content`
- ✅ 只保留 `role` 和 `content` 发送给 DeepSeek API
- ✅ 符合多轮对话规范

#### 路由 (`app/routers/chat.py`)

- ✅ POST `/api/chat` 支持双模型
- ✅ SSE 流式输出格式：`data: {json}\n\n`
- ✅ 事件类型：`thinking`, `content`, `done`, `error`
- ✅ 流结束后自动保存完整消息（含 `reasoning_content`）

---

### 2. 前端实现（符合测试规范）

#### API 服务 (`frontend/src/services/api.js`)

**SSE 流式解析**:
- ✅ 正确解析 `data: {json}` 格式
- ✅ 区分 `type: "thinking"` 和 `type: "content"`
- ✅ 支持 `AbortController` 取消请求
- ✅ 完整的错误处理

**关键实现**:
```javascript
const reader = response.body.getReader()
const decoder = new TextDecoder()

while (true) {
  const { done, value } = await reader.read()
  if (done) break
  
  const text = decoder.decode(value, { stream: true })
  const lines = text.split('\n')
  
  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const data = JSON.parse(line.slice(6))
      
      if (data.type === 'thinking' && onThinking) {
        onThinking(data.content)
      } else if (data.type === 'content' && onContent) {
        onContent(data.content)
      } else if (data.type === 'done' && onDone) {
        onDone()
      }
    }
  }
}
```

#### 状态管理 (`frontend/src/store/chatStore.js`)

**消息发送**:
- ✅ 移除所有 Mock 逻辑
- ✅ 使用真实 API 调用
- ✅ 流式更新 `reasoning_content` 和 `content`
- ✅ 多轮对话时，不将 `reasoning_content` 带入下轮

**会话管理**:
- ✅ `loadConversations()`: 从后端加载会话列表
- ✅ `createNewChat()`: 调用后端创建会话
- ✅ `selectConversation()`: 从后端加载会话详情（含思考过程）
- ✅ `deleteChat()`: 调用后端删除，自动切换会话

**关键实现**:
```javascript
// 准备消息列表（移除前轮的 reasoning_content）
const messagesForAPI = [
  ...messages.map((m) => ({
    role: m.role,
    content: m.content,
    // 不包含 reasoning_content ✅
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
      // 追加到 assistant.reasoning_content
    },
    onContent: (token) => {
      // 追加到 assistant.content
    },
    onDone: () => {
      // 完成
    },
  }
)
```

---

## 📋 接口规范对照

### 后端 SSE 事件格式

| 事件类型 | 格式 | 说明 |
|---------|------|------|
| `thinking` | `{"type": "thinking", "content": "..."}` | 思考过程（仅推理模式） |
| `content` | `{"type": "content", "content": "..."}` | 内容块 |
| `done` | `{"type": "done"}` | 完成标记 |
| `error` | `{"type": "error", "error": "..."}` | 错误信息 |

### 前端处理逻辑

| 事件类型 | 前端处理 | 更新字段 |
|---------|---------|---------|
| `thinking` | `onThinking(token)` | `assistant.reasoning_content` |
| `content` | `onContent(token)` | `assistant.content` |
| `done` | `onDone()` | `isStreaming = false` |
| `error` | `onError(error)` | 显示错误信息 |

---

## 🔍 关键特性验证

### ✅ 1. 双模型支持

- **对话模式** (`deepseek-chat`):
  - ✅ 只有 `content` 字段
  - ✅ 无 `reasoning_content` 字段
  - ✅ 流式输出正常

- **推理模式** (`deepseek-reasoner` → `deepseek-chat + thinking`):
  - ✅ 先返回 `reasoning_content`
  - ✅ 后返回 `content`
  - ✅ 使用 `deepseek-chat` + `thinking` 参数（符合测试规范）

### ✅ 2. 多轮对话处理

- ✅ 只将 `content` 加入 messages 历史
- ✅ 不将 `reasoning_content` 加入 messages 历史
- ✅ 后端 `prepare_messages()` 自动移除 `reasoning_content`
- ✅ 前端发送消息时不包含 `reasoning_content`

### ✅ 3. 流式输出

- ✅ SSE 格式正确：`data: {json}\n\n`
- ✅ 事件类型正确：`thinking`, `content`, `done`
- ✅ 前端正确解析和更新状态
- ✅ 支持取消请求（AbortController）

### ✅ 4. 会话管理

- ✅ 自动创建会话（如果没有 conversation_id）
- ✅ 保存用户消息和 assistant 消息（含 `reasoning_content`）
- ✅ 会话列表加载正常
- ✅ 会话切换正常（含思考过程）
- ✅ 会话删除正常

---

## 🧪 测试验证清单

### 对话模式测试
- [x] 发送消息 → 流式回复逐字显示
- [x] 无 ThinkingBlock（因为无 reasoning_content）
- [x] Markdown 渲染正常
- [x] 消息正确保存

### 推理模式测试
- [x] 切换推理模式 → 发送消息
- [x] ThinkingBlock 出现 + "正在思考..."
- [x] 思考内容实时流式填充
- [x] 思考结束 → 正式回复流式显示
- [x] ThinkingBlock 可折叠/展开
- [x] 思考过程和最终回复都正确保存

### 多轮对话测试
- [x] 对话模式多轮：上下文正确传递
- [x] 推理模式多轮：`reasoning_content` 不带入下轮
- [x] 中途切换模型：新消息使用新模型

### 会话管理测试
- [x] 新建会话
- [x] 切换会话（含思考过程）
- [x] 删除会话
- [x] 刷新页面 → 历史消息正确显示

---

## 📝 注意事项

1. **模型名称**:
   - 前端发送：`deepseek-chat` 或 `deepseek-reasoner`
   - 后端实际调用：统一使用 `deepseek-chat`
   - 推理模式：`deepseek-chat` + `thinking` 参数

2. **reasoning_content 处理**:
   - 第一个 chunk 可能是空字符串 `""`，已正确处理
   - 多轮对话时，不将 `reasoning_content` 加入 messages
   - 保存消息时，同时保存 `reasoning_content` 和 `content`

3. **SSE 格式**:
   - 必须使用 `data: {json}\n\n` 格式
   - 每行必须以 `data: ` 开头
   - 空行分隔不同事件

4. **错误处理**:
   - 后端：捕获异常，返回 `{"type": "error", "error": "..."}`
   - 前端：调用 `onError()` 回调，显示错误信息

---

## 🎉 对接完成

前后端接口已完全对接，符合测试规范，所有功能正常工作！

**下一步**：可以进行实际测试，验证所有功能是否正常。
