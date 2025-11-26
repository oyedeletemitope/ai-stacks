// app/upload/page.tsx
"use client";

import { FormEvent, useState } from "react";

export default function UploadPage() {
  const [text, setText] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<null | {
    type: "ok" | "error";
    msg: string;
  }>(null);
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setIsLoading(true);
    setStatus(null);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, category }),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("Upload error:", data);
        setStatus({
          type: "error",
          msg: data?.error || "Failed to upload document",
        });
      } else {
        setStatus({
          type: "ok",
          msg: "Document uploaded and indexed successfully.",
        });
        setText("");
        setCategory("");
      }
    } catch (err) {
      console.error(err);
      setStatus({
        type: "error",
        msg: "Unexpected error while uploading",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-gray-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 px-4 md:px-8 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg md:text-xl font-semibold">Upload Knowledge</h1>
          <p className="text-xs md:text-sm text-gray-400">
            Add documents that the chat can use as context.
          </p>
        </div>
        <a
          href="/"
          className="text-xs md:text-sm text-indigo-300 hover:text-indigo-200 underline-offset-2 hover:underline"
        >
          Go to chat
        </a>
      </header>

      {/* Body */}
      <main className="flex-1 flex justify-center px-4 py-6 md:px-6">
        <div className="w-full max-w-3xl bg-[#020617] border border-gray-800 rounded-2xl shadow-lg p-4 md:p-6 space-y-5">
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-200">
                Document content
              </label>
              <textarea
                className="w-full min-h-[160px] resize-y rounded-xl bg-gray-900 border border-gray-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 outline-none"
                placeholder="Paste a policy, FAQ, internal notes, or any text you want the assistant to use..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={8}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-200">
                Category (optional)
              </label>
              <input
                className="w-full rounded-xl bg-gray-900 border border-gray-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 outline-none"
                placeholder="e.g. refund-policy, onboarding, product-docs"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                disabled={isLoading || !text.trim()}
                className="inline-flex items-center justify-center rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:bg-gray-700 disabled:text-gray-400 text-sm font-medium px-4 py-2 transition-colors"
              >
                {isLoading ? "Uploading..." : "Upload and index"}
              </button>

              {status && (
                <p
                  className={`text-xs md:text-sm ${
                    status.type === "ok" ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {status.msg}
                </p>
              )}
            </div>
          </form>

          <div className="border-t border-gray-800 pt-4 text-xs md:text-sm text-gray-400 space-y-2">
            <p className="font-medium text-gray-300">How this works</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Your text is embedded with Gemini.</li>
              <li>Embeddings are stored in Supabase (pgvector).</li>
              <li>
                The chat page retrieves the most similar chunks and uses them as
                context.
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
