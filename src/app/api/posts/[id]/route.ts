import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// DELETE /api/posts/:id — Studio only (the Studio lives behind the unlisted /Rahul URL)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await db.post.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }
}
