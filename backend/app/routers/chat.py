"""
对话路由 - 双模型流式输出
"""
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from app.models.schemas import ChatRequest, ChatMessage
from app.services.llm_service import stream_chat, stream_reasoning
from app.services import conversation_service
import json


router = APIRouter(prefix="/api", tags=["chat"])


async def _stream_response(generator, conversation_id: str, model: str):
    """
    生成 SSE 流式响应
    
    Args:
        generator: 异步生成器
        conversation_id: 会话ID
        model: 模型名称
    """
    reasoning_content = ""
    content = ""
    
    async for event in generator:
        if event.get("type") == "error":
            yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"
            return
        
        if event.get("type") == "thinking":
            reasoning_content += event.get("content", "")
            yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"
        
        elif event.get("type") == "content":
            content += event.get("content", "")
            yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"
        
        elif event.get("type") == "done":
            yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"
            
            # 流结束后保存 assistant 消息
            if conversation_id and content:
                assistant_message = ChatMessage(
                    role="assistant",
                    content=content,
                    reasoning_content=reasoning_content if reasoning_content else None
                )
                conversation_service.add_message(conversation_id, assistant_message)
            
            return


@router.post("/chat")
async def chat(request: ChatRequest):
    """
    对话接口 - 支持双模型流式输出
    
    - **deepseek-chat**: 普通对话模式，只返回 content
    - **deepseek-reasoner**: 推理模式，先返回 reasoning_content，后返回 content
    """
    # 验证消息列表
    if not request.messages:
        raise HTTPException(status_code=400, detail="Messages cannot be empty")
    
    # 获取最后一条用户消息（用于保存）
    user_message = None
    for msg in reversed(request.messages):
        if msg.role == "user":
            user_message = msg
            break
    
    # 如果没有会话ID，创建新会话
    conversation_id = request.conversation_id
    if not conversation_id:
        conv = conversation_service.create_conversation(model=request.model)
        conversation_id = conv.id
    
    # 保存用户消息
    if user_message:
        conversation_service.add_message(conversation_id, user_message)
    
    # 准备消息列表（转换为字典格式）
    messages = [
        {
            "role": msg.role,
            "content": msg.content,
            "reasoning_content": msg.reasoning_content
        }
        for msg in request.messages
    ]
    
    # 根据模型分发
    if request.model == "deepseek-chat":
        generator = stream_chat(messages)
    elif request.model == "deepseek-reasoner":
        generator = stream_reasoning(messages)
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported model: {request.model}")
    
    # 返回流式响应
    return StreamingResponse(
        _stream_response(generator, conversation_id, request.model),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
