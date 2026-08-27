from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from backend.services.rag import ask_question

router = APIRouter()


class ChatRequest(BaseModel):
    question: str
    filename: Optional[str] = None
    tag: Optional[str] = None
    uploaded_after: Optional[str] = None


@router.post("/chat")
def chat(request: ChatRequest):
    result = ask_question(
        question=request.question,
        filename=request.filename,
        tag=request.tag,
        uploaded_after=request.uploaded_after
    )

    return result