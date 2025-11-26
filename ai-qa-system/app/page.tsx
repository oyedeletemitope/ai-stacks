"use client";

import { FormEvent, useState } from "react";
import { useChat } from "@ai-sdk/react";

export default function ChatPage() {
  const [input, setInput] = useState("");

  // useChat will call /api/chat by default
  const { messages, sendMessage, status, error } = useChat();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = input.trim();
    if (!value) return;

    await sendMessage({ text: value });

    setInput("");
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-50 px-4">
      <div className="w-full max-w-4xl space-y-4">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold">Knowledge-base assistant</h1>
          <p className="text-sm text-slate-400">
            Ask questions about your uploaded documents. Manage files on the{" "}
            <a
              href="/upload"
              className="underline underline-offset-4 hover:text-slate-200"
            >
              upload page
            </a>
            .
          </p>
        </header>

        <section className="border border-slate-800 rounded-xl bg-slate-900/70 backdrop-blur p-4 flex flex-col h-[480px]">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-3">
            {messages.length === 0 && (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm text-center px-4">
                No messages yet. Try something like{" "}
                <span className="italic ml-1">
                  “How does the refund process work?”
                </span>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-slate-50"
                  }`}
                >
                  <div className="text-[11px] font-medium uppercase tracking-wide opacity-70 mb-1">
                    {m.role === "user" ? "You" : "Assistant"}
                  </div>

                  {m.parts?.map((part, idx) => {
                    if (part.type === "text") {
                      return <div key={idx}>{part.text}</div>;
                    }
                    return null;
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Status / Errors */}
          <div className="mt-2 text-xs text-slate-500 min-h-5">
            {status === "streaming"
              ? "Generating answer..."
              : status === "submitted"
              ? "Sending request..."
              : ""}
            {error && (
              <span className="text-red-400 ml-2">
                {error.message || "Something went wrong."}
              </span>
            )}
          </div>

          {/* Input */}
          <form onSubmit={onSubmit} className="mt-3 flex gap-2">
            <input
              className="flex-1 rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ask something about your uploaded docs..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              disabled={!input.trim() || status === "streaming"}
              className="px-4 py-2 rounded-md text-sm font-medium bg-blue-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status === "streaming" ? "Thinking..." : "Send"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
