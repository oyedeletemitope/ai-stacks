from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from app.rag import index_text, generate_answer

app = FastAPI(title="AI KB Mobile Backend")

# Allow mobile app on same network
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # dev only
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class UploadBody(BaseModel):
    text: str


class ChatBody(BaseModel):
    question: str
    user_id: Optional[str] = None


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/upload")
def upload(body: UploadBody):
    text = body.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text is required")
    result = index_text(text)
    return result


@app.post("/api/chat")
def chat(body: ChatBody):
    question = body.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question is required")
    result = generate_answer(question)
    return result
