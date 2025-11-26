// app/routes/upload.tsx
import type { ActionFunctionArgs } from "react-router";
import { Form, Link, useNavigation } from "react-router";

import { splitText } from "../text-utils.server";
import { embedText } from "../ollama.server";
import { createDocumentRecord } from "../pb.server";

type ActionResult = { ok: true } | { ok: false; error: string };

export async function action({
  request,
}: ActionFunctionArgs): Promise<ActionResult> {
  const formData = await request.formData();
  const text = (formData.get("text") as string | null)?.trim();
  const category = (formData.get("category") as string | null)?.trim() || null;

  if (!text) {
    return { ok: false, error: "Please provide some document text." };
  }

  const chunks = splitText(text);
  if (chunks.length === 0) {
    return { ok: false, error: "No usable text chunks found." };
  }

  try {
    for (const chunk of chunks) {
      const embedding = await embedText(chunk);
      await createDocumentRecord({
        content: chunk,
        embedding,
        category,
      });
    }

    return { ok: true };
  } catch (err: any) {
    console.error("Upload error:", err);
    return {
      ok: false,
      error: err?.message || "Failed to upload and index document.",
    };
  }
}

type UploadProps = {
  actionData?: ActionResult;
};

export default function Upload({ actionData }: UploadProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const error = actionData && !actionData.ok ? actionData.error : undefined;
  const success = actionData && actionData.ok;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      <header className="border-b border-slate-800 px-4 md:px-8 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg md:text-xl font-semibold">Upload knowledge</h1>
          <p className="text-xs md:text-sm text-slate-400">
            Add documents that the chat can use as context.
          </p>
        </div>
        <Link
          to="/"
          className="text-xs md:text-sm text-indigo-300 hover:text-indigo-200 underline-offset-2 hover:underline"
        >
          Go to chat
        </Link>
      </header>

      <section className="flex-1 flex justify-center px-4 py-6 md:px-6">
        <div className="w-full max-w-3xl bg-slate-900/70 border border-slate-800 rounded-2xl p-4 md:p-6 space-y-5">
          <Form method="post" className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">
                Document content
              </label>
              <textarea
                name="text"
                className="w-full min-h-[160px] resize-y rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none"
                placeholder="Paste a policy, FAQ, or internal notes..."
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">
                Category (optional)
              </label>
              <input
                name="category"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none"
                placeholder="e.g. refund-policy, onboarding"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center rounded-xl bg-indigo-500 hover:bg-indigo-400 text-sm font-medium px-4 py-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Indexing..." : "Upload and index"}
              </button>

              <p className="text-xs md:text-sm text-slate-400 min-h-[1.25rem]">
                {error && <span className="text-red-400">{error}</span>}
                {success && !error && (
                  <span className="text-emerald-400">
                    Document uploaded and indexed.
                  </span>
                )}
              </p>
            </div>
          </Form>
        </div>
      </section>
    </main>
  );
}
