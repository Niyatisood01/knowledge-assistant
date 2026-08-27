from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routes import auth
from backend.routes.upload import router as upload_router
from backend.routes.chat import router as chat_router
from backend.routes.graph import router as graph_router
from backend.routes.conversations import router as conversations_router

from backend.database.connection import Base, engine
from backend.database.chat_models import Conversation, ChatMessage


# ==========================================
# Create database tables
# ==========================================

Base.metadata.create_all(bind=engine)


# ==========================================
# Create FastAPI application
# ==========================================

app = FastAPI()


# ==========================================
# Authentication routes
# ==========================================

app.include_router(auth.router)


# ==========================================
# Upload PDF routes
# ==========================================

app.include_router(upload_router)


# ==========================================
# Chat routes
# ==========================================

app.include_router(chat_router)


# ==========================================
# Knowledge Graph routes
# ==========================================

app.include_router(graph_router)


# ==========================================
# Chat History routes
# ==========================================

app.include_router(conversations_router)


# ==========================================
# Enable CORS
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://10.71.95.29:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# Home
# ==========================================

@app.get("/")
def home():
    return {
        "message": "Knowledge Assistant Backend"
    }