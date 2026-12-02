import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isStudioAuthed } from "@/lib/studio-auth";

// DELETE /api/posts/:id — Studio only
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isStudioAuthed(req)) {
    return NextResponse.json({ error: "Studio access required." }, { status: 401 });
  }
  const { id } = await params;
  try {
    await db.post.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }
}
