"""
会话存储服务 - JSON 文件存储
"""
import json
import os
import uuid
from datetime import datetime
from typing import List, Optional, Dict, Any
from app.config import DATA_DIR
from app.models.schemas import ChatMessage, Conversation, ConversationListItem


# 确保数据目录存在
os.makedirs(DATA_DIR, exist_ok=True)


def _get_file_path(conversation_id: str) -> str:
    """获取会话文件路径"""
    return os.path.join(DATA_DIR, f"{conversation_id}.json")


def _load_conversation(conversation_id: str) -> Optional[Dict[str, Any]]:
    """加载会话数据"""
    file_path = _get_file_path(conversation_id)
    if not os.path.exists(file_path):
        return None
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return None


def _save_conversation(data: Dict[str, Any]) -> None:
    """保存会话数据"""
    file_path = _get_file_path(data["id"])
    with open(file_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def create_conversation(model: str = "deepseek-chat") -> Conversation:
    """创建新会话"""
    conversation_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat() + "Z"
    
    data = {
        "id": conversation_id,
        "title": "新的对话",
        "model": model,
        "created_at": now,
        "updated_at": now,
        "messages": []
    }
    
    _save_conversation(data)
    
    return Conversation(
        id=data["id"],
        title=data["title"],
        model=data["model"],
        created_at=datetime.fromisoformat(data["created_at"].replace("Z", "+00:00")),
        updated_at=datetime.fromisoformat(data["updated_at"].replace("Z", "+00:00")),
        messages=[]
    )


def get_conversation(conversation_id: str) -> Optional[Conversation]:
    """获取会话详情（含思考过程）"""
    data = _load_conversation(conversation_id)
    if not data:
        return None
    
    messages = [
        ChatMessage(
            role=msg["role"],
            content=msg["content"],
            reasoning_content=msg.get("reasoning_content")
        )
        for msg in data.get("messages", [])
    ]
    
    return Conversation(
        id=data["id"],
        title=data["title"],
        model=data["model"],
        created_at=datetime.fromisoformat(data["created_at"].replace("Z", "+00:00")),
        updated_at=datetime.fromisoformat(data["updated_at"].replace("Z", "+00:00")),
        messages=messages
    )


def list_conversations() -> List[ConversationListItem]:
    """列出所有会话（按 updated_at 倒序）"""
    conversations = []
    
    if not os.path.exists(DATA_DIR):
        return conversations
    
    for filename in os.listdir(DATA_DIR):
        if not filename.endswith('.json'):
            continue
        
        conversation_id = filename[:-5]  # 移除 .json 后缀
        data = _load_conversation(conversation_id)
        
        if data:
            conversations.append(ConversationListItem(
                id=data["id"],
                title=data["title"],
                model=data["model"],
                created_at=datetime.fromisoformat(data["created_at"].replace("Z", "+00:00")),
                updated_at=datetime.fromisoformat(data["updated_at"].replace("Z", "+00:00"))
            ))
    
    # 按 updated_at 倒序排序
    conversations.sort(key=lambda x: x.updated_at, reverse=True)
    return conversations


def update_conversation(conversation_id: str, title: str) -> Optional[Conversation]:
    """更新会话标题"""
    data = _load_conversation(conversation_id)
    if not data:
        return None
    
    data["title"] = title
    data["updated_at"] = datetime.utcnow().isoformat() + "Z"
    _save_conversation(data)
    
    return get_conversation(conversation_id)


def delete_conversation(conversation_id: str) -> bool:
    """删除会话"""
    file_path = _get_file_path(conversation_id)
    if os.path.exists(file_path):
        os.remove(file_path)
        return True
    return False


def add_message(conversation_id: str, message: ChatMessage) -> Optional[Conversation]:
    """添加消息到会话（含 reasoning_content）"""
    data = _load_conversation(conversation_id)
    if not data:
        return None
    
    # 构建消息数据
    msg_data = {
        "role": message.role,
        "content": message.content,
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }
    
    # 如果有 reasoning_content，也保存
    if message.reasoning_content:
        msg_data["reasoning_content"] = message.reasoning_content
    
    data["messages"].append(msg_data)
    data["updated_at"] = datetime.utcnow().isoformat() + "Z"
    
    # 如果是第一条用户消息，自动生成标题（前20字）
    if len(data["messages"]) == 1 and message.role == "user":
        title = message.content[:20] + ("..." if len(message.content) > 20 else "")
        data["title"] = title
    
    _save_conversation(data)
    
    return get_conversation(conversation_id)
