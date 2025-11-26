// app/api/chat/route.ts
import { NextResponse } from "next/server";
import { streamText, convertToModelMessages, type UIMessage } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createServerSupabase } from "@/lib/serverSupabase";

export const runtime = "nodejs";
// (optional but nice for Vercel)
export const maxDuration = 30;

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY || "",
});

const CHAT_MODEL_ID = "gemini-2.5-flash";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log("Chat route body:", JSON.stringify(body, null, 2));

    let messages: UIMessage[] = [];

    // default useChat() sends { messages, ... }
    if (Array.isArray(body.messages)) {
      messages = body.messages;
    } else if (body.message) {
      messages = [body.message];
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      console.error("No messages array in request body.");
      return NextResponse.json(
        { error: "Messages are required" },
        { status: 400 }
      );
    }

    // Helper to extract plain text from a message
    function extractText(msg: any): string {
      if (!msg) return "";

      if (typeof msg.content === "string") {
        return msg.content.trim();
      }

      if (Array.isArray(msg.content)) {
        return msg.content
          .filter((p: any) => p?.type === "text" && typeof p.text === "string")
          .map((p: any) => p.text)
          .join("\n")
          .trim();
      }

      if (Array.isArray(msg.parts)) {
        return msg.parts
          .filter((p: any) => p?.type === "text" && typeof p.text === "string")
          .map((p: any) => p.text)
          .join("\n")
          .trim();
      }

      return "";
    }

    // Find last user message
    let userMessageText = "";
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        userMessageText = extractText(messages[i]);
        if (userMessageText) break;
      }
    }

    if (!userMessageText) {
      console.error("Could not find user message in messages:", messages);
      return NextResponse.json(
        { error: "User message is required" },
        { status: 400 }
      );
    }

    // 3. Embed user query
    const embedRes = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=" +
        process.env.GEMINI_API_KEY,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: {
            parts: [{ text: userMessageText }],
          },
        }),
      }
    );

    const embedJson = await embedRes.json();

    if (!embedRes.ok) {
      console.error("Gemini embed error in /api/chat:", embedJson);
      return NextResponse.json(
        { error: "Could not embed query" },
        { status: 500 }
      );
    }

    const queryEmbedding: number[] = embedJson?.embedding?.values ?? [];
    console.log("Chat query embedding length:", queryEmbedding.length);

    if (!Array.isArray(queryEmbedding) || queryEmbedding.length === 0) {
      console.error("Empty query embedding in /api/chat:", embedJson);
      return NextResponse.json(
        { error: "Embedding was empty" },
        { status: 500 }
      );
    }

    // 4. Retrieve similar documents from Supabase
    const supabase = createServerSupabase();

    const { data: matches, error } = await supabase.rpc("match_documents", {
      query_embedding: queryEmbedding,
      match_threshold: 0.2,
      match_count: 5,
    });

    if (error) {
      console.error("Supabase match_documents error:", error);
      return NextResponse.json(
        { error: "Vector search failed", details: error.message },
        { status: 500 }
      );
    }

    console.log("Retrieved matches:", matches?.length ?? 0);

    const contextText =
      matches && matches.length > 0
        ? matches.map((m: any) => m.content).join("\n\n")
        : "No relevant documents were found in the knowledge base.";

    const systemPrompt = [
      "You are a helpful assistant for a small knowledge base.",
      "Use the context below to answer the user’s question.",
      "If the context does not contain the answer, say you do not know.",
      "",
      "Context:",
      contextText,
    ].join("\n");

    // 5. Stream response via AI SDK - **UI message stream**
    const result = streamText({
      model: google(CHAT_MODEL_ID),
      system: systemPrompt,
      messages: convertToModelMessages(messages),
    });

    // ⬅ this is the important change
    return result.toUIMessageStreamResponse();
  } catch (err) {
    console.error("Chat route error:", err);
    return NextResponse.json(
      { error: "Unexpected server error in /api/chat" },
      { status: 500 }
    );
  }
}
