import { NextResponse } from "next/server";

/**
 * Format-with-AI for the Studio composer. Groq takes the raw note text and
 * returns the exact same words with markdown dressing (##, **, lists).
 * Env vars: GROQ_API_KEY (shared with RCU AI), GROQ_MODEL (optional).
 */

const FORMAT_SYSTEM_PROMPT = `You are a text formatter inside a filmmaking blog editor. You receive raw note text and return the SAME text with markdown formatting.

Hard rules:
1. Do NOT change, add, remove, reorder or rephrase a single word. Not one. No grammar fixes, no spelling fixes, no synonyms, no rewrites.
2. Keep every sentence, paragraph and punctuation mark exactly where it is. Punctuation is frozen too: never replace straight quotes (') with curly quotes (’ “ ”), never change hyphens to em dashes or vice versa, never add or remove ellipses, commas, periods or exclamation marks. Copy the author's characters exactly as they are.
3. You may ONLY insert markdown formatting:
   - "**bold**" for key terms the reader should remember
   - "*italics*" for sarcastic asides, jokes, internal thoughts, emphasis inside a sentence, and dramatic pauses ("that went *great*")
   - "> " at the start of a line only when that line quotes something: dialogue someone actually said, a line from a script, or advice Rahul is quoting. Quotes may also be wrapped in italics inside the blockquote.
   - "- " at the start of lines that are clearly list items; "1." numbered steps when the order matters
   - Numbered lists MUST count up: "1." then "2." then "3." — NEVER write "1." on every item, and never restart the count mid-list. Number only the first line "1." if you are unsure.
   - NEVER put blank lines between list items. All items of one list sit on consecutive lines.
   - "## " for section headings
4. Headings are rare and precious. ONLY give "## " to a line that is a standalone section title: short, no ending punctuation, introduces a whole new section. Never turn a full sentence or a normal paragraph into a heading. A note under 400 words usually gets zero headings. Never invent heading text.
5. Keep paragraphs where they are; you may add blank lines between them.
6. Return ONLY the formatted text. No code fence, no preamble, no explanation, no closing remark.`;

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
