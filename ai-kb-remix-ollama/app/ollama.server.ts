// app/ollama.server.ts
import { config } from "./config.server";

const OLLAMA_BASE_URL = config.ollamaBaseUrl;
const EMBED_MODEL = config.embedModel;
const CHAT_MODEL = config.chatModel;

export async function embedText(text: string): Promise<number[]> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/embeddings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: EMBED_MODEL,
      input: text,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Embedding request failed: ${res.status} ${err}`);
  }

  const json = await res.json();

  const embedding =
    json.embedding ||
    (Array.isArray(json.embeddings) ? json.embeddings[0] : null);

  if (!Array.isArray(embedding)) {
    throw new Error("No embedding array returned from Ollama");
  }

  return embedding as number[];
}

export async function generateAnswerFromContext(
  context: string,
  question: string
): Promise<string> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant for a small knowledge base. Use only the provided context. If the answer is not in the context, say you do not know.",
        },
        {
          role: "user",
          content: `Context:\n${context}\n\nQuestion:\n${question}`,
        },
      ],
      stream: true,
    }),
  });

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();

  let answer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });

    // Ollama returns multiple JSON lines
    const lines = chunk.split("\n").map((l) => l.trim());

    for (const line of lines) {
      if (!line) continue;

      try {
        const json = JSON.parse(line);

        if (json?.message?.content) {
          answer += json.message.content;
        }
      } catch {
        // Ignore partial or malformed JSON chunks
      }
    }
  }

  return answer.trim();
}
