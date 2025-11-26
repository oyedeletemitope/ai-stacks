# app/services/rag.py
from typing import List
from langchain_community.chat_models import ChatOllama
from langchain_core.messages import SystemMessage, HumanMessage

from app.config import settings
from app.services.db import embeddings_collection
from app.services.embeddings import embed_text

chat_model = ChatOllama(
    model="phi3",
    base_url=settings.ollama_base_url,
    temperature=0.2,
)

def retrieve_context(query_embedding: List[float], k: int = 5) -> List[dict]:
    """
    Run MongoDB Atlas Vector Search using $vectorSearch.
    """
    pipeline = [
        {
            "$vectorSearch": {
                "index": "vector_index",  # name of the index you will create in Atlas
                "path": "embedding",
                "queryVector": query_embedding,
                "numCandidates": 100,
                "limit": k,
            }
        },
        {
            "$project": {
                "_id": 0,
                "content": 1,
                "category": "$metadata.category",
                "score": {"$meta": "vectorSearchScore"},
            }
        },
    ]

    results = list(embeddings_collection.aggregate(pipeline))
    return results

def generate_answer(question: str) -> dict:
    query_embedding = embed_text(question)
    matches = retrieve_context(query_embedding, k=5)

    if not matches:
        context = "No relevant documents were found in the knowledge base."
    else:
        context = "\n\n".join(m["content"] for m in matches)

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

    response = chat_model.invoke(messages)

    return {
        "answer": response.content,
        "matches": matches,
    }
