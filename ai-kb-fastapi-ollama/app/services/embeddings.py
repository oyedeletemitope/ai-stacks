# app/services/embeddings.py
from typing import List
from langchain_community.embeddings import OllamaEmbeddings  # :contentReference[oaicite:4]{index=4}
from app.config import settings

# Reuse a single embedding client instance
_ollama_embeddings = OllamaEmbeddings(
    model="mxbai-embed-large",
    base_url=settings.ollama_base_url,
)

def embed_text(text: str) -> List[float]:
    """Embed a single query string."""
    return _ollama_embeddings.embed_query(text)

def embed_chunks(chunks: list[str]) -> List[List[float]]:
    """Embed multiple document chunks."""
    if not chunks:
        return []
    return _ollama_embeddings.embed_documents(chunks)
