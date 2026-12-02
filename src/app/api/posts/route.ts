import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isStudioAuthed } from "@/lib/studio-auth";

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
}

// GET /api/posts?tier=free|premium
export async function GET(req: NextRequest) {
  const tier = req.nextUrl.searchParams.get("tier");
  try {
    const posts = await db.post.findMany({
      where: { published: true, ...(tier ? { tier } : {}) },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ posts });
  } catch (err) {
    // Database not reachable (e.g. serverless platform without the SQLite
    // file). Degrade gracefully — the public site still renders, just empty.
    console.error("GET /api/posts failed:", err);
    return NextResponse.json({ posts: [] });
  }
}

// POST /api/posts — Studio only
export async function POST(req: NextRequest) {
  if (!isStudioAuthed(req)) {
    return NextResponse.json({ error: "Studio access required." }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  const title = String(body.title || "").trim();
  const content = String(body.content || "").trim();
  const excerpt = String(body.excerpt || "").trim();
  const category = String(body.category || "Directing").trim();
  const tier = body.tier === "premium" ? "premium" : "free";
  const readMinutes = Math.max(1, Math.min(120, Number(body.readMinutes) || 5));

  if (!title || !content || !excerpt) {
    return NextResponse.json(
      { error: "Title, excerpt and content are required." },
      { status: 400 }
    );
  }

  let slug = slugify(title) || `note-${Date.now()}`;
  const clash = await db.post.findUnique({ where: { slug } });
  if (clash) slug = `${slug}-${Date.now().toString(36)}`;

  const post = await db.post.create({
    data: { title, slug, excerpt, content, category, tier, readMinutes },
  });
  return NextResponse.json({ post }, { status: 201 });
}
