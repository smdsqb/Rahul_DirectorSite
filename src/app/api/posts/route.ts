import { NextResponse } from "next/server";

/*
 * Posts now live in Cloud Firestore and are read/written directly by the
 * browser (see src/lib/posts.ts + src/lib/firebase.ts).
 * This route is kept as a stub so old links don't 404.
 */
export async function GET() {
  return NextResponse.json({ posts: [], migrated: "firestore" });
}
