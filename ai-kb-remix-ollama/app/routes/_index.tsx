// app/routes/_index.tsx
import type { ActionFunctionArgs } from "react-router";
import { Form, Link, useNavigation } from "react-router";

import { embedText, generateAnswerFromContext } from "../ollama.server";
import { listDocuments } from "../pb.server";
import { cosineSimilarity } from "../text-utils.server";

type ChatMessage = { role: "user" | "assistant"; text: string };

type ActionResult = {
  messages: ChatMessage[];
  error?: string;
};

export async function action({
  request,
}: ActionFunctionArgs): Promise<ActionResult> {
  const formData = await request.formData();
  const question = (formData.get("question") as string | null)?.trim() || "";
  const existingMessagesRaw = formData.get("messages") as string | null;

  const messages: ChatMessage[] = existingMessagesRaw
    ? JSON.parse(existingMessagesRaw)
    : [];

  if (!question) {
    return {
      messages,
      error: "Please enter a question.",
    };
  }

  const updatedMessages: ChatMessage[] = [
    ...messages,
    { role: "user", text: question },
  ];

  try {
    const queryEmbedding = await embedText(question);
    const docs = await listDocuments();

    if (!docs.length) {
      updatedMessages.push({
        role: "assistant",
        text: "There are no documents in the knowledge base yet. Try uploading some content first.",
      });
      return { messages: updatedMessages };
    }

    const scored = docs
      .map((doc) => {
        let embedding: number[] = [];

        if (Array.isArray(doc.embedding)) {
          embedding = doc.embedding as number[];
        } else if (typeof doc.embedding === "string") {
          try {
            embedding = JSON.parse(doc.embedding);
          } catch {
            embedding = [];
          }
        } else if (doc.embedding && typeof doc.embedding === "object") {
          embedding = doc.embedding as any as number[];
        }

        const score = cosineSimilarity(queryEmbedding, embedding);
        return { doc, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const context = scored.map((s) => s.doc.content).join("\n\n");

    const answer = await generateAnswerFromContext(context, question);

    updatedMessages.push({
      role: "assistant",
      text: answer || "(No answer returned.)",
    });

    return { messages: updatedMessages };
  } catch (err: any) {
    console.error("Chat error:", err);
    updatedMessages.push({
      role: "assistant",
      text: "Something went wrong while generating an answer.",
    });

    return {
      messages: updatedMessages,
      error: err?.message,
    };
  }
}

type IndexProps = {
  actionData?: ActionResult;
};

export default function Index({ actionData }: IndexProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const messages = actionData?.messages ?? [];
  const error = actionData?.error;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-50 px-4">
      <div className="w-full max-w-4xl space-y-4">
        <header className="space-y-1 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Knowledge-base assistant</h1>
            <p className="text-sm text-slate-400">
              Ask questions about your uploaded documents.
            </p>
          </div>
          <Link
            to="/upload"
            className="text-xs md:text-sm text-indigo-300 hover:text-indigo-200 underline-offset-2 hover:underline"
          >
            Go to upload page
          </Link>
        </header>

        <section className="border border-slate-800 rounded-xl bg-slate-900/70 backdrop-blur p-4 flex flex-col h-[480px]">
          <div className="flex-1 overflow-y-auto pr-1 space-y-3">
            {messages.length === 0 && (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm text-center px-4">
                No messages yet. Try something like{" "}
                <span className="italic ml-1">
                  “How does the refund process work?”
                </span>
              </div>
            )}

            {messages.map((m: ChatMessage, idx: number) => (
              <div
                key={idx}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-800 text-slate-50"
                  }`}
                >
                  <div className="text-[11px] font-medium uppercase tracking-wide opacity-70 mb-1">
                    {m.role === "user" ? "You" : "Assistant"}
                  </div>
                  <div>{m.text}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2 text-xs text-slate-500 min-h-5">
            {isSubmitting ? "Generating answer..." : ""}
            {error && <span className="text-red-400 ml-2">{error}</span>}
          </div>

          <Form method="post" className="mt-3 flex gap-2">
            <input
              name="question"
              className="flex-1 rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Ask something about your uploaded docs..."
              autoComplete="off"
            />

            <input
              type="hidden"
              name="messages"
              value={JSON.stringify(messages)}
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Thinking..." : "Send"}
            </button>
          </Form>
        </section>
      </div>
    </main>
  );
}
