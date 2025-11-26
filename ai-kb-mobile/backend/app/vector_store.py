import json
import os
from typing import List, Dict, Tuple
import math

DATA_PATH = os.path.join(os.path.dirname(__file__), "documents.json")


def _load_documents() -> List[Dict]:
    if not os.path.exists(DATA_PATH):
        return []
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def _save_documents(docs: List[Dict]) -> None:
    with open(DATA_PATH, "w", encoding="utf-8") as f:
        json.dump(docs, f)


def add_document(text: str, embedding: List[float]) -> None:
    docs = _load_documents()
    docs.append(
        {
            "id": len(docs) + 1,
            "text": text,
            "embedding": embedding,
        }
    )
    _save_documents(docs)


def _cosine_similarity(a: List[float], b: List[float]) -> float:
    if len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def search_similar(query_embedding: List[float], k: int = 5) -> List[Tuple[Dict, float]]:
    docs = _load_documents()
    scored: List[Tuple[Dict, float]] = []
    for d in docs:
        score = _cosine_similarity(query_embedding, d["embedding"])
        scored.append((d, score))
    scored.sort(key=lambda x: x[1], reverse=True)
    return scored[:k]
