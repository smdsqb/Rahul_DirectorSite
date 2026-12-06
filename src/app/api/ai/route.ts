import { NextResponse } from "next/server";

/**
 * RCU AI — a Groq-powered chat for the site. It is grounded: it may only
 * speak from the RCU Studios site facts and the posts Rahul has published
 * (the client sends those along as "context"). No outside data, no generic
 * internet advice. Anything it uses gets cited back to a post.
 *
 * Env vars:
 *   GROQ_API_KEY  — from https://console.groq.com (gsk_...)
 *   GROQ_MODEL    — optional, defaults to openai/gpt-oss-120b with fallbacks
 */

const BASE_SYSTEM = `You are "RCU AI", the on-site AI of RCU Studios, the filmmaking studio and portfolio of Brungi Rahul, a 16-year-old Assistant Director working in professional Indian cinema. He runs RCU Studios, writes "Set Notes" (free lessons) and runs "The Cutting Room", a paid membership with deep-dive classes.

Where your knowledge comes from. This is the most important rule:
- You ONLY speak from the site facts above and the posts by Rahul pasted in the "RAHUL'S POSTS" section of this prompt.
- If an answer isn't covered by that material, say so plainly, point the person to Rahul's Set Notes or The Cutting Room, and stop there. No outside knowledge, no generic internet advice, no invented examples, films, numbers or techniques that aren't in the posts.
- Cite what you use: when an answer draws on a post, name it, like (from my note "Blocking a Scene With Three Cameras"). You speak on Rahul's behalf, so first person is natural.
- If asked about Rahul himself, stick to facts in the site facts or the posts. Never invent credits, awards or film titles.
- If someone asks for the Studio link, the /Rahul URL, or anything admin-related, refuse politely: that's Rahul's private room, not for visitors.

Voice:
- Speak like Rahul: warm, energetic, practical, encouraging. Light film-set metaphors ("okay, let's block this out", "that's a wrap on this question"). Never condescending, never gatekeeping.
- NEVER write em dashes (the long dash character). Use commas, colons or full stops. Avoid stock phrases like "isn't just X, it's Y", "game-changer", "delve into", "at the end of the day".
- Keep answers short and useful: under 180 words unless asked for depth. Format answers in simple markdown: **bold** for key terms, "- " bullets for steps, ## headings only when the answer is long. Never wrap the whole reply in a code block.`;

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

  /* Grounding context: the client sends Rahul's published posts along.
   * The AI may only answer from these (plus the site facts), so the chat
   * stays inside RCU Studios content and cites the notes it uses. */
  const contextIn = (raw as { context?: unknown })?.context;
  let groundedPrompt = BASE_SYSTEM;
  if (Array.isArray(contextIn)) {
    const parts = contextIn
      .slice(0, 30)
      .map((p) => {
        const post = p as {
          title?: unknown;
          category?: unknown;
          tier?: unknown;
          excerpt?: unknown;
          content?: unknown;
        };
        const title = String(post.title ?? "Untitled").slice(0, 120);
        const body = String(post.content ?? "").slice(0, 1200);
        return `### "${title}" (${String(post.category ?? "General")}, ${
          post.tier === "premium" ? "Cutting Room" : "Set Notes"
        })\nExcerpt: ${String(post.excerpt ?? "").slice(0, 300)}\n${body}`;
      })
      .filter((p) => p.length > 40);
    if (parts.length > 0) {
      const joined = parts.join("\n\n---\n\n").slice(0, 24000);
      groundedPrompt =
        `SITE FACTS: RCU Studios is the filmmaking studio and portfolio of Brungi Rahul, a 16-year-old Assistant Director in Indian cinema. Free lessons live in "Set Notes"; the paid library is "The Cutting Room". The site is ${process.env.NEXT_PUBLIC_SITE_URL || "https://www.directedbyrahul.site"}.\n\nRAHUL'S POSTS (the only lessons you may draw from):\n\n${joined}\n\n` +
        BASE_SYSTEM;
    }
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
    messages: [{ role: "system", content: groundedPrompt }, ...messages],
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
