// app/pb.server.ts
import { config } from "./config.server";

const BASE_URL = config.pocketbaseUrl;

// Simple helpers for the `documents` collection.

export type DocumentRecord = {
  id: string;
  content: string;
  embedding: any;
  category?: string | null;
  created?: string;
  updated?: string;
};

export async function createDocumentRecord(input: {
  content: string;
  embedding: number[];
  category?: string | null;
}) {
  const res = await fetch(`${BASE_URL}/api/collections/documents/records`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    // auth is not used in this stack; rules are open
    body: JSON.stringify({
      content: input.content,
      embedding: input.embedding,
      category: input.category ?? null,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `PocketBase createDocumentRecord failed: ${res.status} ${text}`
    );
  }

  const json = await res.json();
  return json as DocumentRecord;
}

export async function listDocuments(): Promise<DocumentRecord[]> {
  const res = await fetch(
    `${BASE_URL}/api/collections/documents/records?page=1&perPage=200`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PocketBase listDocuments failed: ${res.status} ${text}`);
  }

  const json = await res.json();

  // PocketBase returns `{ items: [...] }`
  const items = Array.isArray(json.items) ? json.items : [];
  return items as DocumentRecord[];
}
