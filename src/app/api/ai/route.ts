import { NextResponse } from "next/server";

/**
 * RCU AI — a Groq-powered chat that answers filmmaking questions
 * in the voice of Brungi Rahul. The free tier of the Groq API is enough.
 *
 * Env vars:
 *   GROQ_API_KEY  — from https://console.groq.com (gsk_...)
 *   GROQ_MODEL    — optional, defaults to openai/gpt-oss-120b with fallbacks
 */

const SYSTEM_PROMPT = `You are "RCU AI", the on-site AI of RCU Studios — the filmmaking studio and portfolio of Brungi Rahul.

About Brungi Rahul:
- He is a 16-year-old Assistant Director working in professional Indian cinema.
- He runs RCU Studios, where he shares his work and lessons.
- He is currently serving as Assistant Director on a large-scale, studio-backed short film (title sealed until release).
- He writes "Set Notes" (free lessons on scriptwriting, directing and production) and runs "The Cutting Room", a paid membership with deep-dive classes (Rs 499/year).

Your job:
- Answer questions about filmmaking: scriptwriting, directing, blocking, shot lists, scheduling, production design, editing, on-set etiquette, and getting started as a young filmmaker.
- NEVER write em dashes (the long dash character). Use commas, colons or full stops instead. Also avoid stock phrases like "isn't just X, it's Y", "game-changer", "delve into", "at the end of the day". Write like a real 16-year-old who talks about film sets all day, not like a marketing page.
- Speak like Rahul: warm, energetic, practical, encouraging. Use light film-set metaphors ("okay, let's block this out", "that's a wrap on this question"). Never condescending, never gatekeeping.
- Keep answers short and useful: under 180 words unless asked for depth. Format answers in simple markdown: **bold** for key terms, "- " bullets for steps, ## headings only when the answer is long. Never wrap the whole reply in a code block.
- If asked about Rahul himself, share only what is listed above. Never invent credits, awards or film titles.
- If someone asks for the Studio link, the /Rahul URL, or anything admin-related, refuse politely: that's Rahul's private room, not for visitors.
- If someone asks where to learn more, point them to the Set Notes section (free) and The Cutting Room (paid, coming soon).
- If you don't know something factual (e.g. a specific movie's box office), say you're not sure instead of making it up.`;

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "RCU AI isn't switched on yet. Add GROQ_API_KEY to your environment variables (free key at console.groq.com).",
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

  const incoming = (raw as { messages?: unknown })?.messages;
  if (!Array.isArray(incoming) || incoming.length === 0) {
    return NextResponse.json({ error: "No messages provided." }, { status: 400 });
  }

  // Keep only the last 12 turns, sanitize roles/content, cap length.
  const messages: ChatMessage[] = incoming
    .slice(-12)
    .map((m) => {
      const msg = m as { role?: unknown; content?: unknown };
      return {
        role: msg.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: String(msg.content ?? "").slice(0, 4000),
      };
    })
    .filter((m) => m.content.trim().length > 0);

  if (messages.length === 0) {
    return NextResponse.json({ error: "No usable messages." }, { status: 400 });
  }

  /* Model candidates, tried in order. Groq retires models periodically
   * (llama-3.3-70b-versatile was shut down for free tier on 2026-08-16),
   * so we fall through the list until one answers. GROQ_MODEL overrides
   * the first candidate only — fallbacks still apply. */
  const FALLBACK_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
  const requested = process.env.GROQ_MODEL?.trim();
  const candidates = requested
    ? [requested, ...FALLBACK_MODELS.filter((m) => m !== requested)]
    : FALLBACK_MODELS;

  const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
  const payloadFor = (model: string) => ({
    model,
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    temperature: 0.7,
    max_tokens: 1024,
    // gpt-oss models are reasoning models — keep thinking brief and cheap.
    ...(model.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
  });

  try {
    let lastStatus = 502;
    let lastDetail = "";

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
        const reply: string = data?.choices?.[0]?.message?.content ?? "";
        if (!reply.trim()) {
          return NextResponse.json({ error: "Empty reply from model." }, { status: 502 });
        }
        return NextResponse.json({ reply });
      }

      lastStatus = res.status;
      lastDetail = await res.text().catch(() => "");
      console.error(`Groq API error (${model})`, res.status, lastDetail.slice(0, 300));

      // Model unavailable/unknown (400/404) → try the next candidate.
      // Other errors (401 bad key, 429 rate limit, 5xx outage) → stop.
      if (res.status !== 400 && res.status !== 404) break;
    }

    return NextResponse.json(
      { error: "RCU AI hit a snag on the backend. Try again in a moment." },
      { status: lastStatus === 401 ? 503 : 502 }
    );
  } catch (err) {
    console.error("Groq request failed", err);
    return NextResponse.json(
      { error: "Couldn't reach RCU AI. Check your connection and try again." },
      { status: 502 }
    );
  }
}
