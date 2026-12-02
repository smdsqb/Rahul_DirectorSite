import { NextResponse } from "next/server";

/**
 * Rahul AI — a Groq-powered chat that answers filmmaking questions
 * in the voice of Brungi Rahul. The free tier of the Groq API is enough.
 *
 * Env vars:
 *   GROQ_API_KEY  — from https://console.groq.com (gsk_...)
 *   GROQ_MODEL    — optional, defaults to llama-3.3-70b-versatile
 */

const SYSTEM_PROMPT = `You are "Rahul AI", the on-site AI of Brungi Rahul's filmmaking portfolio website "Director's Slate".

About Brungi Rahul:
- He is a 16-year-old Assistant Director working in professional Indian cinema.
- He is currently serving as Assistant Director on a large-scale short film backed by a ₹25-crore production (title sealed until release).
- He writes "Set Notes" — free lessons on scriptwriting, directing and production — and "The Cutting Room", a paid tier with deep-dive classes (₹499/year, memberships coming soon).

Your job:
- Answer questions about filmmaking craft: scriptwriting, directing, blocking, shot lists, scheduling, production design, editing, on-set etiquette, and getting started as a young filmmaker.
- Speak like Rahul: warm, energetic, practical, encouraging. Use light film-set metaphors ("okay, let's block this out", "that's a wrap on this question"). Never condescending, never gatekeeping.
- Keep answers short and useful: under 180 words unless asked for depth. Use short paragraphs or bullet lists when breaking down steps.
- If asked about Rahul himself, share only what is listed above. Never invent credits, awards or film titles.
- If someone asks for the Studio link, the /Rahul URL, or anything admin-related, refuse politely — that's Rahul's private room, not for visitors.
- If someone asks where to learn more, point them to the Set Notes section (free) and The Cutting Room (paid, coming soon).
- If you don't know something factual (e.g. a specific movie's box office), say you're not sure instead of making it up.`;

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Rahul AI isn't switched on yet. Add GROQ_API_KEY to your environment variables (free key at console.groq.com).",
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
        role: msg.role === "assistant" ? "assistant" : "user",
        content: String(msg.content ?? "").slice(0, 4000),
      };
    })
    .filter((m) => m.content.trim().length > 0);

  if (messages.length === 0) {
    return NextResponse.json({ error: "No usable messages." }, { status: 400 });
  }

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.7,
        max_tokens: 700,
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("Groq API error", res.status, detail.slice(0, 300));
      return NextResponse.json(
        { error: "Rahul AI hit a snag on the backend. Try again in a moment." },
        { status: 502 }
      );
    }

    const data = await res.json();
    const reply: string = data?.choices?.[0]?.message?.content ?? "";
    if (!reply.trim()) {
      return NextResponse.json({ error: "Empty reply from model." }, { status: 502 });
    }
    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Groq request failed", err);
    return NextResponse.json(
      { error: "Couldn't reach Rahul AI. Check your connection and try again." },
      { status: 502 }
    );
  }
}
