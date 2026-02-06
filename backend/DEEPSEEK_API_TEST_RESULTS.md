# DeepSeek API 测试结果与接口规范

## 测试时间
2026-02-06

## API 配置
- **Base URL**: `https://api.deepseek.com`
- **API Key**: `sk-c67c5878350940cf8acdac88f85fb95d`

---

## 测试场景总结

### 1. deepseek-chat 普通对话模式（无思考）

**请求参数:**
```python
model="deepseek-chat"
messages=[{"role": "user", "content": "..."}]
stream=True
```

**响应结构:**
- ✅ **只有 `content` 字段**
- ❌ **无 `reasoning_content` 字段**
- `delta.content`: 字符串，逐字流式返回
- `delta.role`: 第一个 chunk 为 `"assistant"`，后续为 `None`

**Chunk 示例:**
```json
{
  "id": "90649b54-6ece-411c-8aca-9006cc723a13",
  "object": "chat.completion.chunk",
  "created": 1770372018,
  "model": "deepseek-chat",
  "choices": [{
    "index": 0,
    "delta": {
      "role": "assistant",  // 第一个chunk有role，后续为null
      "content": "Python",
      "reasoning_content": null
    },
    "finish_reason": null
  }]
}
```

---

### 2. deepseek-chat 开启思考模式（通过 thinking 参数）

**请求参数:**
```python
model="deepseek-chat"
messages=[{"role": "user", "content": "..."}]
stream=True
extra_body={"thinking": {"type": "enabled"}}
```

**响应结构:**
- ✅ **先有 `reasoning_content` 字段**（思考过程）
- ✅ **后有 `content` 字段**（最终回复）
- ⚠️ **注意**: 即使使用 `deepseek-chat`，开启 thinking 后，返回的 `model` 字段会变成 `"deepseek-reasoner"`

**Chunk 示例:**
```json
{
  "id": "5d162e66-457a-4f0d-b0a4-91ee1e67695f",
  "object": "chat.completion.chunk",
  "created": 1770372020,
  "model": "deepseek-reasoner",  // ⚠️ 注意：返回的model变了
  "choices": [{
    "index": 0,
    "delta": {
      "role": "assistant",  // 第一个chunk
      "content": null,
      "reasoning_content": ""  // 空字符串开始
    },
    "finish_reason": null
  }]
}
```

**流式输出顺序:**
1. 先输出 `reasoning_content`（思考过程）
2. 后输出 `content`（最终回复）
3. 两者可能交替出现，但总体顺序是：先思考，后回复

---

### 3. deepseek-reasoner 模式

**请求参数:**
```python
model="deepseek-reasoner"
messages=[{"role": "user", "content": "..."}]
stream=True
```

**响应结构:**
- ✅ **先有 `reasoning_content` 字段**（思考过程）
- ✅ **后有 `content` 字段**（最终回复）
- 与 `deepseek-chat + thinking` 行为一致

**Chunk 示例:**
```json
{
  "id": "201cd752-4cd1-4e41-8b0a-2a1cf67dd428",
  "object": "chat.completion.chunk",
  "created": 1770372032,
  "model": "deepseek-reasoner",
  "choices": [{
    "index": 0,
    "delta": {
      "role": "assistant",
      "content": null,
      "reasoning_content": "好的"
    },
    "finish_reason": null
  }]
}
```

---

### 4. 多轮对话规范

**关键发现:**
- ✅ **只将 `content` 添加到 messages 历史**
- ❌ **不将 `reasoning_content` 添加到 messages 历史**
- 多轮对话时，前一轮的 `reasoning_content` 不会影响下一轮

**正确的 messages 构建:**
```python
# 第一轮
messages = [{"role": "user", "content": "9.11 和 9.8，哪个更大？"}]
response = client.chat.completions.create(...)
reasoning_content_1 = ""  # 收集但不加入历史
content_1 = ""  # 收集并加入历史

# 第二轮
messages.append({"role": "assistant", "content": content_1})  # ✅ 只加content
messages.append({"role": "user", "content": "strawberry 这个单词里有几个 R？"})
# ❌ 不要加: messages.append({"role": "assistant", "content": reasoning_content_1})
```

---

## Chunk 结构详细分析

### 通用字段
- `id`: 字符串，同一轮对话的所有 chunks 共享同一个 id
- `object`: `"chat.completion.chunk"`
- `created`: Unix 时间戳（整数）
- `model`: 字符串，实际使用的模型名称
- `choices`: 数组，通常只有一个元素

### Choice 字段
- `index`: 整数，通常为 0
- `delta`: 增量数据对象
- `finish_reason`: 字符串或 null
  - `null`: 流式输出中
  - `"stop"`: 正常结束
  - `"length"`: 达到最大长度
  - `"content_filter"`: 内容过滤

### Delta 字段
- `role`: 字符串或 null
  - 第一个 chunk: `"assistant"`
  - 后续 chunks: `null`
- `content`: 字符串或 null
  - 普通模式：逐字返回内容
  - 推理模式：先为 null，思考结束后开始返回
- `reasoning_content`: 字符串或 null（仅在推理模式存在）
  - 第一个 chunk: 可能为空字符串 `""`
  - 后续 chunks: 逐字返回思考内容
  - 思考结束后: 不再出现此字段

---

## 流式输出处理建议

### 后端处理逻辑

```python
reasoning_content = ""
content = ""

for chunk in response:
    delta = chunk.choices[0].delta
    
    # 检查 reasoning_content
    if hasattr(delta, "reasoning_content") and delta.reasoning_content:
        reasoning_content += delta.reasoning_content
        # 发送 SSE: {"type": "thinking", "content": delta.reasoning_content}
    
    # 检查 content
    if hasattr(delta, "content") and delta.content:
        content += delta.content
        # 发送 SSE: {"type": "content", "content": delta.content}
    
    # 检查是否结束
    if chunk.choices[0].finish_reason:
        # 发送 SSE: {"type": "done"}
        break
```

### 前端处理逻辑

```javascript
// SSE 事件格式
// data: {"type": "thinking", "content": "..."}
// data: {"type": "content", "content": "..."}
// data: {"type": "done"}

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const text = decoder.decode(value);
  const lines = text.split('\n');
  
  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const data = JSON.parse(line.slice(6));
      
      if (data.type === 'thinking') {
        // 追加到 thinking_content
        appendThinking(data.content);
      } else if (data.type === 'content') {
        // 追加到 content
        appendContent(data.content);
      } else if (data.type === 'done') {
        // 完成
        onDone();
      }
    }
  }
}
```

---

## 关键注意事项

1. **模型标识**: 
   - 使用 `deepseek-chat + thinking` 时，返回的 `model` 字段会变成 `"deepseek-reasoner"`
   - 前端需要根据实际返回的 `model` 字段判断，而不是请求参数

2. **reasoning_content 处理**:
   - 只在推理模式（`deepseek-reasoner` 或 `deepseek-chat + thinking`）存在
   - 多轮对话时，**不要**将 `reasoning_content` 加入 messages 历史
   - 只将 `content` 加入 messages 历史

3. **流式输出顺序**:
   - 推理模式：先 `reasoning_content`，后 `content`
   - 普通模式：只有 `content`
   - 两者可能交替出现，但总体顺序不变

4. **空值处理**:
   - `delta.content` 和 `delta.reasoning_content` 可能为 `null` 或空字符串 `""`
   - 需要检查 `hasattr()` 和值不为空再处理

5. **finish_reason**:
   - 流式输出中通常为 `null`
   - 最后一个 chunk 可能包含 `finish_reason: "stop"`

---

## 测试结论

✅ **三种模式都测试通过**

1. **deepseek-chat（普通）**: 只有 content，无 reasoning_content
2. **deepseek-chat + thinking**: 先 reasoning_content，后 content
3. **deepseek-reasoner**: 先 reasoning_content，后 content

✅ **多轮对话规范确认**: 只将 content 加入历史，不加入 reasoning_content

✅ **流式输出格式**: 可以通过 SSE 事件类型区分 thinking 和 content

---

## 下一步：Phase 3 开发建议

1. **后端 llm_service.py**:
   - `stream_chat()`: 处理 deepseek-chat（普通模式）
   - `stream_reasoning()`: 处理 deepseek-reasoner 或 deepseek-chat + thinking
   - 统一返回格式：`{"type": "thinking"/"content", "content": "..."}`

2. **后端 chat.py**:
   - 根据请求的 `model` 参数分发到不同服务
   - 使用 `StreamingResponse` 返回 SSE 格式

3. **前端 api.js**:
   - 解析 SSE 事件，区分 `type: "thinking"` 和 `type: "content"`
   - 分别调用 `onThinking()` 和 `onContent()` 回调

4. **前端 chatStore.js**:
   - `appendThinking()`: 追加到 `reasoning_content`
   - `appendToken()`: 追加到 `content`
   - 保存消息时，同时保存 `reasoning_content` 和 `content`
