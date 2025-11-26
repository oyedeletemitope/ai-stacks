// app/config.server.ts
export const config = {
  pocketbaseUrl: process.env.POCKETBASE_URL ?? "http://127.0.0.1:8090",
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434",
  embedModel: process.env.EMBED_MODEL ?? "mxbai-embed-large",
  chatModel: process.env.CHAT_MODEL ?? "phi3",
};
