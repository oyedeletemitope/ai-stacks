# app/routes/chat.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.services.rag import generate_answer

router = APIRouter(prefix="/api", tags=["chat"])

class ChatBody(BaseModel):
    question: str
    user_id: Optional[str] = None  # reserved for future chat history

@router.post("/chat")
async def chat(body: ChatBody):
    question = body.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question is required")

    result = generate_answer(question)
    return result
