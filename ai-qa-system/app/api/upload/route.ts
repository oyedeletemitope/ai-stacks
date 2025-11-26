// app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/serverSupabase";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { text, category } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    // Call our embed endpoint
    const embedRes = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/embed`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      }
    );

    const embedJson = await embedRes.json();

    if (!embedRes.ok) {
      console.error("Embedding failed:", embedJson);
      return NextResponse.json(
        { error: "Embedding failed", details: embedJson },
        { status: 500 }
      );
    }

    const embedding: number[] = embedJson.embedding;
    console.log("Upload embedding length:", embedding?.length);

    const supabase = createServerSupabase();

    const { error } = await supabase.from("documents").insert({
      user_id: null, // hook this up to auth later if needed
      content: text,
      category: category ?? null,
      embedding,
    });

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: "Supabase insert failed", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Upload route error:", err);
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
