---
name: ChatGPT Clone Plan
overview: 基于 React + Python FastAPI + DeepSeek 双模型（deepseek-chat 对话 + deepseek-reasoner 推理），开发类 ChatGPT 对话系统，支持思考过程可折叠展示、模型切换、流式输出、会话管理、Markdown 渲染。
todos:
  - id: p1-1-frontend-scaffold
    content: P1.1 使用 Vite 创建 React 前端项目
    status: completed
  - id: p1-2-frontend-deps
    content: "P1.2 安装前端依赖: zustand, react-markdown, remark-gfm, rehype-highlight, highlight.js, lucide-react"
    status: completed
  - id: p1-3-tailwind-setup
    content: P1.3 安装并配置 Tailwind CSS + darkMode
    status: completed
  - id: p1-4-vite-proxy
    content: P1.4 配置 vite.config.js 开发代理 /api -> localhost:8000
    status: completed
  - id: p1-5-backend-scaffold
    content: P1.5 创建后端目录结构 + requirements.txt
    status: completed
  - id: p1-6-backend-env
    content: P1.6 创建 .env 模板(双模型配置) + config.py
    status: completed
  - id: p1-7-backend-install
    content: P1.7 安装后端依赖 pip install
    status: completed
  - id: p1-8-backend-health
    content: P1.8 创建 FastAPI 最小入口 main.py + GET /api/health
    status: completed
  - id: p1-9-health-test
    content: "P1.9 前后端健康检测: 后端 /api/health + 前端代理转发验证"
    status: in_progress
  - id: p2-1-layout
    content: "P2.1 App.jsx 主布局: Sidebar + ChatWindow 两栏 + 深色主题"
    status: pending
  - id: p2-2-sidebar
    content: "P2.2 Sidebar + ConversationItem: 会话列表/新建/选中/删除"
    status: pending
  - id: p2-3-input-area
    content: "P2.3 InputArea: textarea自适应/Enter发送/发送按钮/停止生成按钮"
    status: pending
  - id: p2-4-model-toggle
    content: "P2.4 ModelToggle: 顶部切换「对话模式」/「推理模式」"
    status: pending
  - id: p2-5-message-bubble
    content: "P2.5 MessageBubble: user/assistant样式 + Markdown渲染 + 代码高亮复制"
    status: pending
  - id: p2-6-thinking-block
    content: "P2.6 ThinkingBlock: 可折叠思考过程(默认展开/动画/脉冲指示器)"
    status: pending
  - id: p2-7-chat-window
    content: "P2.7 ChatWindow + WelcomePage: 消息列表/自动滚动/空状态欢迎页"
    status: pending
  - id: p2-8-chat-store
    content: "P2.8 chatStore.js: Zustand状态 + Mock actions(模拟流式+思考过程)"
    status: pending
  - id: p2-9-mock-test
    content: "P2.9 纯前端Mock验收: 全部UI交互/流式效果/思考折叠/模型切换"
    status: pending
  - id: p3-1-schemas
    content: "P3.1 schemas.py: ChatMessage(含reasoning_content) + ChatRequest(含model) + Conversation"
    status: pending
  - id: p3-2-llm-chat
    content: "P3.2 llm_service.py - stream_chat(): deepseek-chat流式对话"
    status: pending
  - id: p3-3-llm-reasoner
    content: "P3.3 llm_service.py - stream_reasoning(): deepseek-reasoner流式推理(thinking+content)"
    status: pending
  - id: p3-4-chat-router
    content: "P3.4 chat.py: POST /api/chat 双模型分发 + SSE流式返回"
    status: pending
  - id: p3-5-conversation-service
    content: "P3.5 conversation_service.py: JSON文件CRUD + reasoning_content存储"
    status: pending
  - id: p3-6-conversation-router
    content: "P3.6 conversations.py: 会话CRUD路由"
    status: pending
  - id: p3-7-swagger-test
    content: "P3.7 Swagger测试: deepseek-chat + deepseek-reasoner 流式接口验证"
    status: pending
  - id: p4-1-api-service
    content: "P4.1 api.js: sendMessage流式解析(区分thinking/content事件)"
    status: pending
  - id: p4-2-store-real
    content: "P4.2 chatStore.js: Mock替换为真实API + appendThinking/appendToken双通道"
    status: pending
  - id: p4-3-integration-chat
    content: "P4.3 联调对话模式: deepseek-chat 流式回复验证"
    status: pending
  - id: p4-4-integration-reasoner
    content: "P4.4 联调推理模式: 思考过程流式展示 + 最终回复 + 折叠/展开"
    status: pending
  - id: p4-5-multi-round
    content: "P4.5 多轮对话验证: 上下文传递 + reasoner的reasoning_content不带入下轮"
    status: pending
  - id: p4-6-full-test
    content: "P4.6 双模型完整验收: 两种模式多轮对话 + 中途切换模型"
    status: pending
  - id: p5-1-sidebar-api
    content: "P5.1 Sidebar接入API: 从后端加载会话列表"
    status: pending
  - id: p5-2-new-conversation
    content: "P5.2 新建会话: 调用后端创建 → 自动切换 → 清空消息区"
    status: pending
  - id: p5-3-switch-conversation
    content: "P5.3 切换会话: 加载历史消息(含思考过程) → 更新聊天窗口"
    status: pending
  - id: p5-4-delete-conversation
    content: "P5.4 删除会话: 确认 → 后端删除 → 列表移除 → 自动切换"
    status: pending
  - id: p5-5-auto-title
    content: "P5.5 会话标题自动生成: 首条消息前20字 → PATCH更新"
    status: pending
  - id: p6-1-theme-polish
    content: "P6.1 深色主题精修: 统一配色/ThinkingBlock特殊样式/代码块主题"
    status: pending
  - id: p6-2-stop-generation
    content: "P6.2 停止生成: AbortController取消 + 内容保留 + 状态恢复"
    status: pending
  - id: p6-3-responsive
    content: "P6.3 响应式适配: 移动端侧边栏折叠/汉堡菜单"
    status: pending
  - id: p6-4-error-loading
    content: "P6.4 错误处理: 网络错误提示/重试按钮/loading状态"
    status: pending
  - id: p6-5-final-test
    content: "P6.5 全流程验收: 完整用户旅程测试(双模型+会话管理+Markdown+移动端)"
    status: pending
isProject: false
---

# ChatGPT Clone 对话问答系统开发规划（DeepSeek 双模型版）

## 一、整体技术架构

```mermaid
graph TB
  subgraph frontend [Frontend - React + Vite]
    UI[ChatUI]
    Toggle[Model Toggle]
    ThinkUI["ThinkingBlock(可折叠思考过程)"]
    SSE[SSE Stream Parser]
    Store[Zustand State]
    MDRender[Markdown Renderer]
  end

  subgraph backend [Backend - Python FastAPI]
    API[REST API]
    Router[Chat Router - 模型分发]
    StreamChat[StreamingResponse - Chat]
    StreamReason[StreamingResponse - Reasoner]
    SessionMgr[Session Manager]
  end

  subgraph storage [Storage]
    JSON_DB[JSON Files]
  end

  subgraph deepseek [DeepSeek API]
    V3[deepseek-chat - V3 对话模型]
    R1[deepseek-reasoner - R1 推理模型]
  end

  UI --> Toggle
  UI --> ThinkUI
  UI --> SSE
  Store --> UI
  MDRender --> UI
  SSE --> API
  API --> Router
  Router -->|"model=deepseek-chat"| StreamChat
  Router -->|"model=deepseek-reasoner"| StreamReason
  API --> SessionMgr
  SessionMgr --> JSON_DB
  StreamChat --> V3
  StreamReason --> R1
```



## 二、DeepSeek 双模型对比

**deepseek-chat (V3 对话模型):**

- 通用对话，响应快
- 支持 temperature, top_p 等参数
- 返回字段: `delta.content`
- SSE 事件: `type: "content"`

**deepseek-reasoner (R1 推理模型):**

- 先输出思考过程 (Chain of Thought)，再输出最终答案
- 不支持 temperature, top_p 等参数
- 返回字段: 先 `delta.reasoning_content`（思考），后 `delta.content`（答案）
- SSE 事件: 先 `type: "thinking"`，后 `type: "content"`
- 多轮对话时，前轮的 `reasoning_content` **不可**带入下轮上下文

## 三、技术栈明细

**前端：**

- **框架**: React 18 + Vite
- **状态管理**: Zustand
- **HTTP/SSE**: 原生 fetch + ReadableStream
- **Markdown**: react-markdown + remark-gfm + rehype-highlight
- **样式**: Tailwind CSS (深色主题)
- **图标**: lucide-react

**后端：**

- **框架**: FastAPI (异步)
- **流式响应**: StreamingResponse (SSE)
- **LLM SDK**: openai (配置 base_url 指向 DeepSeek)
- **数据存储**: JSON 文件
- **配置**: python-dotenv

## 四、项目目录结构

```
chatgpt_clone/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatWindow.jsx          # 聊天主窗口
│   │   │   ├── MessageBubble.jsx       # 消息气泡(Markdown渲染)
│   │   │   ├── ThinkingBlock.jsx       # 思考过程可折叠区域 ★
│   │   │   ├── InputArea.jsx           # 输入区域
│   │   │   ├── ModelToggle.jsx         # 模型切换开关 ★
│   │   │   ├── Sidebar.jsx             # 左侧会话列表
│   │   │   ├── ConversationItem.jsx    # 会话列表项
│   │   │   ├── WelcomePage.jsx         # 空状态欢迎页
│   │   │   └── CodeBlock.jsx           # 代码块(含复制按钮)
│   │   ├── store/
│   │   │   └── chatStore.js            # Zustand 状态管理
│   │   ├── services/
│   │   │   └── api.js                  # API + SSE 流式解析
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── main.py                     # FastAPI 入口
│   │   ├── routers/
│   │   │   ├── chat.py                 # 对话路由(双模型分发)
│   │   │   └── conversations.py        # 会话管理路由
│   │   ├── services/
│   │   │   ├── llm_service.py          # LLM 服务(chat + reasoner)
│   │   │   └── conversation_service.py # 会话存储
│   │   ├── models/
│   │   │   └── schemas.py              # 数据模型
│   │   └── config.py                   # 配置
│   ├── data/conversations/
│   ├── requirements.txt
│   └── .env
│
└── README.md
```

## 五、SSE 数据协议设计

后端统一 SSE 事件格式，前端根据 `type` 字段区分处理:

```
# 推理模式 - 先发思考过程，后发最终回复
data: {"type": "thinking", "content": "让我分析一下..."}
data: {"type": "thinking", "content": "首先考虑..."}
...
data: {"type": "content", "content": "根据分析，"}
data: {"type": "content", "content": "答案是..."}
...
data: {"type": "done"}

# 对话模式 - 只发内容(无 thinking)
data: {"type": "content", "content": "你好！"}
data: {"type": "content", "content": "我可以帮你..."}
...
data: {"type": "done"}
```

## 六、核心数据流

```mermaid
sequenceDiagram
  participant User
  participant React
  participant FastAPI
  participant DeepSeek

  User->>React: 输入消息 + 选择模型模式
  React->>React: 添加用户消息到状态
  React->>FastAPI: "POST /api/chat {messages, model, conversation_id}"

  alt 对话模式 deepseek-chat
    FastAPI->>DeepSeek: "chat.completions.create(model=deepseek-chat, stream=True)"
    loop 流式返回
      DeepSeek-->>FastAPI: "delta.content"
      FastAPI-->>React: "SSE {type:content, content:token}"
      React-->>User: 实时显示回复
    end
  else 推理模式 deepseek-reasoner
    FastAPI->>DeepSeek: "chat.completions.create(model=deepseek-reasoner, stream=True)"
    loop 思考阶段
      DeepSeek-->>FastAPI: "delta.reasoning_content"
      FastAPI-->>React: "SSE {type:thinking, content:token}"
      React-->>User: "实时显示思考过程(可折叠区域)"
    end
    loop 回复阶段
      DeepSeek-->>FastAPI: "delta.content"
      FastAPI-->>React: "SSE {type:content, content:token}"
      React-->>User: 实时显示最终回复
    end
  end

  FastAPI->>FastAPI: "保存完整消息(含reasoning_content)"
  React->>React: 标记完成
```



## 七、开发步骤（按顺序执行）

---

### Phase 1: 项目初始化 + 健康检测（9 步）

> 目标：搭建前后端脚手架，配置就绪，**前后端均可启动并通过健康检查验证连通性**。

**P1.1 创建前端项目**

- `npm create vite@latest frontend -- --template react`

**P1.2 安装前端核心依赖**

- `npm install zustand react-markdown remark-gfm rehype-highlight highlight.js lucide-react`

**P1.3 配置 Tailwind CSS**

- `npm install -D tailwindcss postcss autoprefixer && npx tailwindcss init -p`
- `tailwind.config.js`: content 路径 + `darkMode: 'class'`
- `index.css`: `@tailwind base; @tailwind components; @tailwind utilities;`

**P1.4 配置 Vite 开发代理**

- `vite.config.js`: `server.proxy` 将 `/api` -> `http://localhost:8000`

**P1.5 创建后端目录结构 + requirements.txt**

- 目录: `backend/app/{routers,services,models}`, `backend/data/conversations`
- `requirements.txt`:

```
fastapi==0.115.*
uvicorn[standard]==0.34.*
openai==1.*
python-dotenv==1.*
pydantic==2.*
```

**P1.6 创建后端配置文件**

- `backend/.env`:

```bash
DEEPSEEK_API_KEY=your-api-key-here
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_CHAT_MODEL=deepseek-chat
DEEPSEEK_REASONER_MODEL=deepseek-reasoner
```

- `backend/app/config.py`: 加载以上 4 个配置项

**P1.7 安装后端依赖**

- `cd backend && pip install -r requirements.txt`

**P1.8 创建 FastAPI 最小入口 + 健康检查**

- `backend/app/main.py`: app 实例 + CORS + `GET /api/health` 返回:

```json
{"status": "ok", "models": ["deepseek-chat", "deepseek-reasoner"]}
```

**P1.9 前后端健康检测**

- 后端: `uvicorn app.main:app --reload --port 8000` → `curl /api/health` 返回 200
- 前端: `npm run dev` → 浏览器 `fetch('/api/health')` 通过代理成功返回后端数据

**Phase 1 验收**: 前端 dev server 运行正常；后端 /api/health 返回正确；前端代理转发到后端成功。

---

### Phase 2: 前端 UI 开发 - 纯 Mock 数据（9 步）

> 目标：**完成所有前端 UI 组件**，使用 Mock 数据模拟交互，不依赖后端 API。包含深色主题、模型切换、思考过程展示。

**P2.1 主布局 (App.jsx)**

- Flex 两栏: 左侧 Sidebar `w-64 bg-gray-950` + 右侧 ChatWindow `flex-1 bg-gray-800`
- `h-screen`, `dark` class 默认深色主题
- 顶部 ModelToggle 区域

**P2.2 侧边栏 (Sidebar.jsx + ConversationItem.jsx)**

- Sidebar: "New Chat" 按钮(Plus) + 会话列表(可滚动)
- ConversationItem: 标题截断 + 选中高亮 + hover 删除图标(Trash2)
- Mock: 3-5 条示例会话

**P2.3 输入区域 (InputArea.jsx)**

- textarea 自适应高度 (1~6 行)
- Enter 发送 / Shift+Enter 换行
- 发送按钮 (SendHorizonal)
- 流式期间: 禁用输入 + "Stop generating" 按钮 (Square)

**P2.4 模型切换 (ModelToggle.jsx)**

- 聊天区顶部居中的 Toggle 组件
- 两个 Tab: 「对话模式」「推理模式」
- 选中高亮 + 模型描述:
  - 对话模式: "DeepSeek V3 - 快速对话"
  - 推理模式: "DeepSeek R1 - 深度推理"
- 存入 store.currentModel

**P2.5 消息气泡 (MessageBubble.jsx + CodeBlock.jsx)**

- user: 右对齐，深色圆角背景
- assistant: 左对齐，AI 头像图标
- ReactMarkdown 渲染 (remarkGfm + rehypeHighlight)
- CodeBlock: 代码块右上角复制按钮 + "Copied!" 提示
- 流式末尾闪烁光标 `▌`
- 含 reasoning_content 时，上方渲染 ThinkingBlock

**P2.6 思考过程区域 (ThinkingBlock.jsx) -- 核心新增**

- 位于 assistant 气泡内，正式回复之上
- 可折叠 (默认展开):
  - 顶部: 「思考过程」标题 + ChevronDown/Up 折叠按钮
  - 思考中: 「正在思考...」+ 脉冲动画指示器
  - 思考完成: 「思考过程」+ 耗时显示 (如 "12s")
- 内容区:
  - 左侧竖线装饰 (border-left)
  - 半透明灰色背景，区别于正式回复
  - 支持 Markdown 渲染
  - 展开/收起: max-height transition 平滑动画

**P2.7 聊天窗口 (ChatWindow.jsx + WelcomePage.jsx)**

- ChatWindow: 消息列表 + useRef 自动滚动到底部
- WelcomePage: Logo + "How can I help you today?" + 4 个示例卡片(点击发送)
- messages 为空显示 WelcomePage

**P2.8 Zustand 状态 + Mock Actions (chatStore.js)**

- 状态:
  - `conversations`, `currentConversationId`, `messages`
  - `isStreaming`, `currentModel: 'deepseek-chat'`, `abortController`
- Mock actions:
  - `sendMessage(content)`: setInterval 模拟逐字输出
    - 对话模式: 直接输出回复
    - 推理模式: 先输出 thinking，再输出回复
  - `setModel(model)`, `createNewChat()`, `selectConversation()`, `deleteChat()`

**P2.9 纯前端 Mock 验收**

- 验证清单:
  - 深色主题视觉效果
  - 模型 Toggle 正常切换
  - 对话模式: Mock 流式回复 + Markdown
  - 推理模式: Mock 思考过程(动态指示器) → 完成 → 最终回复
  - 思考过程折叠/展开，动画流畅
  - 代码块复制按钮
  - 侧边栏会话列表/新建/切换/删除
  - 欢迎页示例卡片
  - 停止生成按钮

**Phase 2 验收**: 所有 UI 组件渲染正确，交互流畅，Mock 模拟的对话/推理模式体验完整。

---

### Phase 3: 后端开发 - DeepSeek 双模型（7 步）

> 目标：完成后端所有 API，支持 deepseek-chat 和 deepseek-reasoner 双模型流式调用，Swagger 测试通过。

**P3.1 数据模型 (schemas.py)**

- `ChatMessage`:
  - role: Literal["user", "assistant", "system"]
  - content: str
  - reasoning_content: Optional[str] = None ★
- `ChatRequest`:
  - conversation_id: Optional[str]
  - messages: list[ChatMessage]
  - model: Literal["deepseek-chat", "deepseek-reasoner"] = "deepseek-chat" ★
- `Conversation`: id, title, model, created_at, updated_at, messages
- `ConversationListItem`: id, title, model, created_at, updated_at

**P3.2 LLM 服务 - 对话模式 (llm_service.py)**

- `async def stream_chat(messages) -> AsyncGenerator`:
  - openai.AsyncOpenAI(api_key, base_url)
  - `client.chat.completions.create(model="deepseek-chat", messages, stream=True)`
  - yield `{"type": "content", "content": delta.content}`
  - 结束 yield `{"type": "done"}`

**P3.3 LLM 服务 - 推理模式 (llm_service.py)**

- `async def stream_reasoning(messages) -> AsyncGenerator`:
  - `client.chat.completions.create(model="deepseek-reasoner", messages, stream=True)`
  - 遍历 chunks:
    - `delta.reasoning_content` 存在 → yield `{"type": "thinking", "content": ...}`
    - `delta.content` 存在 → yield `{"type": "content", "content": ...}`
  - 结束 yield `{"type": "done"}`
  - **关键**: 构建 messages 时必须移除前轮的 reasoning_content

**P3.4 对话路由 (chat.py)**

- `POST /api/chat`:
  - 接收 ChatRequest (messages + model + conversation_id)
  - model 分发: `"deepseek-chat"` → stream_chat(), `"deepseek-reasoner"` → stream_reasoning()
  - StreamingResponse, media_type `text/event-stream`
  - 格式: `data: {json}\n\n`
  - 流结束保存完整消息 (content + reasoning_content)

**P3.5 会话存储服务 (conversation_service.py)**

- `create_conversation(model)`: UUID + JSON 文件 + 记录模型
- `get_conversation(id)`: 读取 (含 reasoning_content)
- `list_conversations()`: 按 updated_at 倒序
- `update_conversation(id, title)`, `delete_conversation(id)`
- `add_message(id, message)`: 追加消息 (含 reasoning_content)
- JSON 消息格式:

```json
{
  "role": "assistant",
  "content": "最终回复",
  "reasoning_content": "思考过程（仅推理模式）",
  "timestamp": "2026-02-06T12:00:00Z"
}
```

**P3.6 会话管理路由 (conversations.py)**

- `GET /api/conversations` — 列表
- `POST /api/conversations` — 创建 (接收 model)
- `GET /api/conversations/{id}` — 详情(含思考过程)
- `DELETE /api/conversations/{id}` — 删除
- `PATCH /api/conversations/{id}` — 更新标题

**P3.7 Swagger 测试**

- 对话模式: POST /api/chat (model=deepseek-chat) → 验证 content 事件流
- 推理模式: POST /api/chat (model=deepseek-reasoner) → 验证 thinking → content 分段
- 会话 CRUD: 创建 → 发消息 → 查详情(验证 reasoning_content) → 列表 → 删除

**Phase 3 验收**: 双模型流式接口正常；推理模式返回 thinking + content 分段；会话存储包含思考过程。

---

### Phase 4: 前后端联调 - 双模型集成（6 步）

> 目标：将前端 Mock 替换为真实 API 调用，完成双模型全链路联调。

**P4.1 API 服务层 (api.js)**

- `sendMessage(messages, model, conversationId, {onThinking, onContent, onDone, onError})`:
  - fetch POST `/api/chat` + ReadableStream 解析 SSE
  - `type: "thinking"` → onThinking(token)
  - `type: "content"` → onContent(token)
  - `type: "done"` → onDone()
  - 支持 AbortController
- 其他: fetchConversations, createConversation(model), fetchConversation, deleteConversation, updateConversationTitle

**P4.2 Store 替换真实 API (chatStore.js)**

- 移除 Mock 逻辑
- sendMessage(content):
  1. AbortController
  2. 添加 user 消息
  3. 添加空 assistant 消息 (空 reasoning_content + 空 content)
  4. 调用 api.sendMessage:
    - onThinking: 追加到 assistant.reasoning_content
    - onContent: 追加到 assistant.content
    - onDone: isStreaming = false
- loadConversations, selectConversation, createNewChat, deleteChat → 真实 API

**P4.3 联调对话模式 (deepseek-chat)**

- 切换对话模式 → 发送 → 验证:
  - 流式回复逐字显示 + Markdown 渲染
  - 无 ThinkingBlock

**P4.4 联调推理模式 (deepseek-reasoner)**

- 切换推理模式 → 发送 → 验证:
  - ThinkingBlock 出现 + "正在思考..." + 脉冲动画
  - 思考内容实时流式填充
  - 思考结束 → 正式回复流式显示
  - ThinkingBlock 可折叠/展开

**P4.5 多轮对话验证**

- 对话模式多轮: 上下文正确传递
- 推理模式多轮: reasoning_content **不**带入下轮 messages
- 中途切换模型: 新消息使用新模型

**P4.6 双模型完整验收**

- 新建 → 推理 3 轮 → 切对话 2 轮 → 切推理 → 全部正常
- 刷新页面 → 历史消息(含思考过程)正确显示

**Phase 4 验收**: 双模型流式全链路通畅；思考过程实时展示+可折叠；多轮上下文正确。

---

### Phase 5: 会话管理（5 步）

> 目标：侧边栏接入真实 API，支持会话完整生命周期。

**P5.1 Sidebar 接入 API**

- 启动时 loadConversations() 加载列表
- 按 updated_at 倒序，显示模型标识

**P5.2 新建会话**

- "New Chat" → POST /api/conversations(携带当前模型) → 自动切换 → 清空 → 聚焦

**P5.3 切换会话**

- 点击 → GET /api/conversations/{id} → 加载历史(含 reasoning_content → ThinkingBlock 已折叠显示)

**P5.4 删除会话**

- 删除 → DELETE → 移除 → 自动切换或空状态

**P5.5 自动标题**

- 首条消息前 20 字 → PATCH 更新 → 侧边栏刷新

**Phase 5 验收**: 会话列表从后端加载；新建/切换/删除正常；历史思考过程可查看；标题自动生成。

---

### Phase 6: 体验优化（5 步）

> 目标：打磨细节，提升到接近产品级体验。

**P6.1 深色主题精修**

- 全局: bg-gray-900/950, text-gray-100/300
- ThinkingBlock: 半透明背景 + 左侧蓝色竖线
- 代码块: 深色高亮主题
- 输入框: bg-gray-700, border-gray-600, focus ring

**P6.2 停止生成**

- AbortController.abort() 取消 fetch
- thinking + content 已接收内容保留
- 恢复输入状态

**P6.3 响应式适配**

- 移动端 (<768px): 侧边栏隐藏
- 汉堡菜单 → overlay 滑出
- 选择/点击遮罩后收起

**P6.4 错误处理**

- API 失败: 错误提示 + 重试按钮
- LLM 超时: "AI 服务暂时不可用"
- 加载中: spinner

**P6.5 全流程验收**

- 完整旅程: 欢迎页 → 推理模式 → 思考折叠 → 多轮 → 新建会话 → 对话模式 → 切换会话查历史 → 删除 → 代码复制 → 停止生成 → 移动端
- Markdown 全覆盖: 标题/列表/表格/代码/链接/粗斜体
- 性能: 长对话流畅，思考内容折叠后不卡顿

**Phase 6 验收**: 全流程体验流畅，双模型切换自如，思考过程展示优雅，视觉风格统一。

## 八、关键配置

```bash
# backend/.env
DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxx
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_CHAT_MODEL=deepseek-chat          # V3 对话模型
DEEPSEEK_REASONER_MODEL=deepseek-reasoner  # R1 推理模型
```

两个模型共用同一个 API Key 和 Base URL，仅 model 参数不同。