from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import DEEPSEEK_CHAT_MODEL, DEEPSEEK_REASONER_MODEL
from app.routers import chat, conversations

app = FastAPI(title="ChatGPT Clone API", version="1.0.0")

# CORS middleware - allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(chat.router)
app.include_router(conversations.router)


@app.get("/api/health")
async def health_check():
    """Health check endpoint to verify backend is running."""
    return {
        "status": "ok",
        "models": [DEEPSEEK_CHAT_MODEL, DEEPSEEK_REASONER_MODEL],
    }
