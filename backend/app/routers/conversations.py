"""
会话管理路由
"""
from fastapi import APIRouter, HTTPException
from typing import List
from app.models.schemas import (
    Conversation,
    ConversationListItem,
    ConversationCreate,
    ConversationUpdate
)
from app.services import conversation_service


router = APIRouter(prefix="/api", tags=["conversations"])


@router.get("/conversations", response_model=List[ConversationListItem])
async def list_conversations():
    """获取会话列表（按 updated_at 倒序）"""
    return conversation_service.list_conversations()


@router.post("/conversations", response_model=Conversation)
async def create_conversation(request: ConversationCreate):
    """创建新会话"""
    return conversation_service.create_conversation(model=request.model)


@router.get("/conversations/{conversation_id}", response_model=Conversation)
async def get_conversation(conversation_id: str):
    """获取会话详情（含思考过程）"""
    conv = conversation_service.get_conversation(conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str):
    """删除会话"""
    success = conversation_service.delete_conversation(conversation_id)
    if not success:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"status": "ok"}


@router.patch("/conversations/{conversation_id}", response_model=Conversation)
async def update_conversation(conversation_id: str, request: ConversationUpdate):
    """更新会话标题"""
    conv = conversation_service.update_conversation(conversation_id, request.title)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv
