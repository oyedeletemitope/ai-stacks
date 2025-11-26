// app/text-utils.server.ts

export function splitText(
  text: string,
  maxChars = 1500,
  overlap = 200,
  maxChunks = 20
): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  const chunks: string[] = [];
  const length = cleaned.length;
  let start = 0;

  while (start < length && chunks.length < maxChunks) {
    const end = Math.min(start + maxChars, length);
    const chunk = cleaned.slice(start, end).trim();
    if (chunk) chunks.push(chunk);

    if (end >= length) break;

    let nextStart = end - overlap;
    if (nextStart <= start) {
      nextStart = end;
    }
    start = nextStart;
  }

  return chunks;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < len; i++) {
    const va = a[i];
    const vb = b[i];
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
