import { NextResponse } from "next/server";

/*
 * Stub — post deletion moved to Firestore (client-side, src/lib/posts.ts).
 */
export async function DELETE() {
  return NextResponse.json({ ok: false, migrated: "firestore" }, { status: 410 });
}
