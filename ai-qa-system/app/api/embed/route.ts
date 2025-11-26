// app/api/embed/route.ts
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not set" },
        { status: 500 }
      );
    }

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=" +
      apiKey;

    const body = {
      content: {
        parts: [{ text }],
      },
    };

    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const json = await resp.json();

    if (!resp.ok) {
      console.error("Gemini embed error:", json);
      return NextResponse.json(
        { error: "Gemini embedding failed", details: json },
        { status: 500 }
      );
    }

    const values: number[] = json?.embedding?.values ?? [];

    if (!Array.isArray(values) || values.length === 0) {
      console.warn("No embedding values from Gemini");
    }

    return NextResponse.json({ embedding: values });
  } catch (err) {
    console.error("Embed route error:", err);
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
