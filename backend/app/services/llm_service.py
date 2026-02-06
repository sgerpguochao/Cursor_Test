"""
LLM 服务 - DeepSeek API 调用
"""
from typing import AsyncGenerator, List, Dict, Any
from openai import AsyncOpenAI
from app.config import DEEPSEEK_API_KEY, DEEPSEEK_BASE_URL, DEEPSEEK_CHAT_MODEL, DEEPSEEK_REASONER_MODEL


# 全局客户端实例
_client: AsyncOpenAI = None


def get_client() -> AsyncOpenAI:
    """获取 OpenAI 客户端实例（单例模式）"""
    global _client
    if _client is None:
        _client = AsyncOpenAI(
            api_key=DEEPSEEK_API_KEY,
            base_url=DEEPSEEK_BASE_URL
        )
    return _client


def prepare_messages(messages: List[Dict[str, Any]]) -> List[Dict[str, str]]:
    """
    准备发送给 DeepSeek 的消息列表
    关键：移除前轮的 reasoning_content，只保留 content
    """
    prepared = []
    for msg in messages:
        # 只保留 role 和 content，移除 reasoning_content
        prepared.append({
            "role": msg["role"],
            "content": msg["content"]
        })
    return prepared


async def stream_chat(messages: List[Dict[str, Any]]) -> AsyncGenerator[Dict[str, str], None]:
    """
    对话模式流式输出（deepseek-chat）
    
    Args:
        messages: 消息列表（已移除 reasoning_content）
    
    Yields:
        {"type": "content", "content": "..."} - 内容块
        {"type": "done"} - 完成标记
    """
    client = get_client()
    prepared_messages = prepare_messages(messages)
    
    try:
        response = await client.chat.completions.create(
            model=DEEPSEEK_CHAT_MODEL,
            messages=prepared_messages,
            stream=True
        )
        
        async for chunk in response:
            delta = chunk.choices[0].delta
            
            # 只处理 content 字段
            if hasattr(delta, "content") and delta.content:
                yield {
                    "type": "content",
                    "content": delta.content
                }
            
            # 检查是否完成
            finish_reason = chunk.choices[0].finish_reason
            if finish_reason:
                break
        
        # 确保发送完成标记
        yield {"type": "done"}
        
    except Exception as e:
        yield {
            "type": "error",
            "error": str(e)
        }


async def stream_reasoning(messages: List[Dict[str, Any]]) -> AsyncGenerator[Dict[str, str], None]:
    """
    推理模式流式输出（使用 deepseek-chat + thinking 参数）
    
    根据测试规范，推理模式应该使用 deepseek-chat + thinking 参数，
    而不是直接使用 deepseek-reasoner 模型。
    
    Args:
        messages: 消息列表（已移除 reasoning_content）
    
    Yields:
        {"type": "thinking", "content": "..."} - 思考过程块
        {"type": "content", "content": "..."} - 内容块
        {"type": "done"} - 完成标记
    """
    client = get_client()
    prepared_messages = prepare_messages(messages)
    
    try:
        # 使用 deepseek-chat + thinking 参数实现推理模式
        response = await client.chat.completions.create(
            model=DEEPSEEK_CHAT_MODEL,  # 固定使用 deepseek-chat
            messages=prepared_messages,
            stream=True,
            extra_body={"thinking": {"type": "enabled"}}  # 开启思考模式
        )
        
        async for chunk in response:
            delta = chunk.choices[0].delta
            
            # 处理 reasoning_content（思考过程）
            # 注意：第一个 chunk 的 reasoning_content 可能是空字符串 ""
            if hasattr(delta, "reasoning_content"):
                reasoning_val = delta.reasoning_content
                # 空字符串也需要处理（表示思考开始）
                if reasoning_val is not None and reasoning_val != "":
                    yield {
                        "type": "thinking",
                        "content": reasoning_val
                    }
            
            # 处理 content（最终回复）
            if hasattr(delta, "content") and delta.content:
                yield {
                    "type": "content",
                    "content": delta.content
                }
            
            # 检查是否完成
            finish_reason = chunk.choices[0].finish_reason
            if finish_reason:
                break
        
        # 确保发送完成标记
        yield {"type": "done"}
        
    except Exception as e:
        yield {
            "type": "error",
            "error": str(e)
        }
