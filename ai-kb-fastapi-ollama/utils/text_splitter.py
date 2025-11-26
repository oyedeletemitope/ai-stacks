from typing import List

def split_text(
    text: str,
    max_chars: int = 1500,
    overlap: int = 200,
    max_chunks: int = 20,
) -> List[str]:
    """
    Simple character-based splitter with a hard cap on chunk count.
    Ensures we always move forward and avoid infinite loops for short texts.
    """
    text = text.strip()
    if not text:
        return []

    chunks: List[str] = []
    length = len(text)
    start = 0

    while start < length and len(chunks) < max_chunks:
        end = min(start + max_chars, length)
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)

        # If we reached the end, stop
        if end >= length:
            break

        # Compute next start with overlap, but make sure we advance
        next_start = end - overlap
        if next_start <= start:
            # Fallback: just move to end if overlap is too large for short texts
            next_start = end

        start = next_start

    return chunks
