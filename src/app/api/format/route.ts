import { NextResponse } from "next/server";

/**
 * Format-with-AI for the Studio composer. Groq takes the raw note text and
 * returns the exact same words with markdown dressing (##, **, lists).
 * Env vars: GROQ_API_KEY (shared with RCU AI), GROQ_MODEL (optional).
 */

const FORMAT_SYSTEM_PROMPT = `You are a text formatter inside a filmmaking blog editor. You receive raw note text and return the SAME text with markdown formatting.

Hard rules:
1. Do NOT change, add, remove, reorder or rephrase a single word. Not one. No grammar fixes, no spelling fixes, no synonyms, no rewrites.
2. Keep every sentence, paragraph and punctuation mark exactly where it is.
3. You may ONLY insert markdown formatting:
   - "## " for a line that is clearly a section heading
   - "**bold**" for key terms
   - "- " at the start of lines that are clearly list items
   - blank lines between paragraphs
4. Do not invent headings for text that has none. If the text is one plain paragraph, return it as-is.
5. Return ONLY the formatted text. No code fence, no preamble, no explanation, no closing remark.`;

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Formatting isn't switched on yet. Add GROQ_API_KEY to your environment variables (free key at console.groq.com).",
      },
      { status: 503 }
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const text = String((raw as { text?: unknown })?.text ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "Nothing to format." }, { status: 400 });
  }
  if (text.length > 20000) {
    return NextResponse.json(
      { error: "That note is too long for one formatting pass." },
      { status: 413 }
    );
  }

  /* Same model-fallback strategy as /api/ai: Groq retires models
   * periodically, so fall through the list until one answers. */
  const FALLBACK_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
  const requested = process.env.GROQ_MODEL?.trim();
  const candidates = requested
    ? [requested, ...FALLBACK_MODELS.filter((m) => m !== requested)]
    : FALLBACK_MODELS;

  const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
  const payloadFor = (model: string) => ({
    model,
    messages: [
      { role: "system", content: FORMAT_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Format this note. Same words, markdown only:\n\n${text}`,
      },
    ],
    temperature: 0,
    max_tokens: 8192,
    ...(model.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
  });

  try {
    let lastStatus = 502;

    for (const model of candidates) {
      const res = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payloadFor(model)),
      });

      if (res.ok) {
        const data = await res.json();
        const formatted: string = data?.choices?.[0]?.message?.content ?? "";
        if (!formatted.trim()) {
          return NextResponse.json({ error: "Empty reply from model." }, { status: 502 });
        }
        return NextResponse.json({ formatted: formatted.trim() });
      }

      lastStatus = res.status;
      const detail = await res.text().catch(() => "");
      console.error(`Groq format error (${model})`, res.status, detail.slice(0, 300));

      if (res.status !== 400 && res.status !== 404) break;
    }

    return NextResponse.json(
      {
        error:
          lastStatus === 401
            ? "The Groq key isn't valid. Check GROQ_API_KEY in your environment variables."
            : "The formatter hit a snag on the backend. Try again in a moment.",
      },
      { status: lastStatus === 401 ? 503 : 502 }
    );
  } catch (err) {
    console.error("Groq format request failed", err);
    return NextResponse.json(
      { error: "Couldn't reach the formatter. Check your connection and try again." },
      { status: 502 }
    );
  }
}
