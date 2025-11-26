from typing import List, Dict
from langchain_ollama import OllamaEmbeddings, ChatOllama
from langchain_core.messages import SystemMessage, HumanMessage

from app.config import settings
from app.vector_store import add_document, search_similar

# Embeddings + chat models
_embeddings = OllamaEmbeddings(
    model=settings.embed_model,
    base_url=settings.ollama_base_url,
)

_chat_model = ChatOllama(
    model=settings.chat_model,
    base_url=settings.ollama_base_url,
    temperature=0.2,
)


def embed_text(text: str) -> List[float]:
    return _embeddings.embed_query(text)


def index_text(text: str) -> Dict:
    embedding = embed_text(text)
    add_document(text, embedding)
    return {"status": "ok"}


def generate_answer(question: str, k: int = 5) -> Dict:
    query_embedding = embed_text(question)
    matches = search_similar(query_embedding, k=k)

    if not matches:
        context = "No relevant documents were found in the knowledge base."
        match_texts: List[str] = []
    else:
        match_texts = [m[0]["text"] for m in matches]
        context = "\n\n".join(match_texts)

    system_prompt = (
        "You are a helpful assistant for a small knowledge base. "
        "Use the provided context to answer the question. "
        "If the context does not contain the answer, say you do not know."
    )

    user_prompt = f"Context:\n{context}\n\nQuestion:\n{question}"

    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=user_prompt),
    ]

    response = _chat_model.invoke(messages)

    return {
        "answer": response.content,
        "matches": match_texts,
    }
