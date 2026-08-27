from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from backend.database.connection import SessionLocal
from backend.database.chat_models import Conversation, ChatMessage
from backend.database.crud import get_user_by_email
from backend.auth.dependencies import get_current_user


router = APIRouter(
    prefix="/conversations",
    tags=["Chat History"]
)


# ==========================================
# Request model
# ==========================================

class MessageRequest(BaseModel):
    role: str
    content: str


# ==========================================
# Database dependency
# ==========================================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# ==========================================
# Create a new conversation
# ==========================================

@router.post("/")
def create_conversation(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    email = current_user.get("sub")

    if not email:
        raise HTTPException(
            status_code=401,
            detail="Invalid user token"
        )

    user = get_user_by_email(
        db,
        email
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    conversation = Conversation(
        user_id=user.id,
        title="New Chat"
    )

    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return {
        "id": conversation.id,
        "title": conversation.title,
        "created_at": conversation.created_at
    }


# ==========================================
# Get all conversations
# ==========================================

@router.get("/")
def get_conversations(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    email = current_user.get("sub")

    if not email:
        raise HTTPException(
            status_code=401,
            detail="Invalid user token"
        )

    user = get_user_by_email(
        db,
        email
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    conversations = (
        db.query(Conversation)
        .filter(
            Conversation.user_id == user.id
        )
        .order_by(
            Conversation.created_at.desc()
        )
        .all()
    )

    return [
        {
            "id": conversation.id,
            "title": conversation.title,
            "created_at": conversation.created_at
        }
        for conversation in conversations
    ]


# ==========================================
# Add message to conversation
# ==========================================

@router.post("/{conversation_id}/messages")
def add_message(
    conversation_id: int,
    message: MessageRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    email = current_user.get("sub")

    if not email:
        raise HTTPException(
            status_code=401,
            detail="Invalid user token"
        )

    user = get_user_by_email(
        db,
        email
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    conversation = (
        db.query(Conversation)
        .filter(
            Conversation.id == conversation_id,
            Conversation.user_id == user.id
        )
        .first()
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    if message.role not in [
        "user",
        "assistant"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Role must be user or assistant"
        )

    chat_message = ChatMessage(
        conversation_id=conversation.id,
        role=message.role,
        content=message.content
    )

    db.add(chat_message)
    db.commit()
    db.refresh(chat_message)

    return {
        "id": chat_message.id,
        "conversation_id": chat_message.conversation_id,
        "role": chat_message.role,
        "content": chat_message.content,
        "created_at": chat_message.created_at
    }


# ==========================================
# Get messages from conversation
# ==========================================

@router.get("/{conversation_id}/messages")
def get_messages(
    conversation_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    email = current_user.get("sub")

    if not email:
        raise HTTPException(
            status_code=401,
            detail="Invalid user token"
        )

    user = get_user_by_email(
        db,
        email
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    conversation = (
        db.query(Conversation)
        .filter(
            Conversation.id == conversation_id,
            Conversation.user_id == user.id
        )
        .first()
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    messages = (
        db.query(ChatMessage)
        .filter(
            ChatMessage.conversation_id
            == conversation.id
        )
        .order_by(
            ChatMessage.created_at.asc()
        )
        .all()
    )

    return [
        {
            "id": message.id,
            "role": message.role,
            "content": message.content,
            "created_at": message.created_at
        }
        for message in messages
    ]


# ==========================================
# Delete conversation
# ==========================================

@router.delete("/{conversation_id}")
def delete_conversation(
    conversation_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    email = current_user.get("sub")

    if not email:
        raise HTTPException(
            status_code=401,
            detail="Invalid user token"
        )

    user = get_user_by_email(
        db,
        email
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    conversation = (
        db.query(Conversation)
        .filter(
            Conversation.id == conversation_id,
            Conversation.user_id == user.id
        )
        .first()
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    db.delete(conversation)
    db.commit()

    return {
        "message": "Conversation deleted successfully"
    }