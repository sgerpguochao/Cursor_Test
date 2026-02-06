"""
数据模型定义
"""
from typing import Literal, Optional, List
from datetime import datetime
from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    """聊天消息模型"""
    role: Literal["user", "assistant", "system"]
    content: str
    reasoning_content: Optional[str] = None  # 思考过程（仅推理模式）


class ChatRequest(BaseModel):
    """聊天请求模型"""
    conversation_id: Optional[str] = None
    messages: List[ChatMessage]
    model: Literal["deepseek-chat", "deepseek-reasoner"] = Field(default="deepseek-chat")


class ConversationListItem(BaseModel):
    """会话列表项"""
    id: str
    title: str
    model: str
    created_at: datetime
    updated_at: datetime


class Conversation(BaseModel):
    """完整会话模型"""
    id: str
    title: str
    model: str
    created_at: datetime
    updated_at: datetime
    messages: List[ChatMessage]


class ConversationCreate(BaseModel):
    """创建会话请求"""
    model: Literal["deepseek-chat", "deepseek-reasoner"] = Field(default="deepseek-chat")


class ConversationUpdate(BaseModel):
    """更新会话请求"""
    title: str
