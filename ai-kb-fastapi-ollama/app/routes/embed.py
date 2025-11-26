# app/routes/embed.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.services.db import embeddings_collection
from app.services.embeddings import embed_chunks
from utils.text_splitter import split_text

router = APIRouter(prefix="/api", tags=["embed"])

class UploadBody(BaseModel):
    text: str
    category: Optional[str] = None

@router.post("/upload")
async def upload_document(body: UploadBody):
    text = body.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text is required")

    chunks = split_text(text)

    if not chunks:
        raise HTTPException(status_code=400, detail="No usable text chunks found")

    embeddings = embed_chunks(chunks)

    docs = []
    for chunk, embedding in zip(chunks, embeddings):
        docs.append(
            {
                "content": chunk,
                "embedding": embedding,
                "metadata": {"category": body.category},
            }
        )

    if docs:
        embeddings_collection.insert_many(docs)

    return {
        "status": "ok",
        "chunks_indexed": len(docs),
    }
