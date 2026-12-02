import { NextRequest, NextResponse } from "next/server";
import {
  STUDIO_COOKIE,
  isStudioAuthed,
  studioPassword,
  studioToken,
} from "@/lib/studio-auth";

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days
  secure: process.env.NODE_ENV === "production",
};

// GET /api/studio/auth — is the current visitor signed in?
export async function GET(req: NextRequest) {
  return NextResponse.json({ authed: isStudioAuthed(req) });
}

// POST /api/studio/auth — sign in with the studio password
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!password) {
    return NextResponse.json({ error: "Password required." }, { status: 400 });
  }
  if (password !== studioPassword()) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  const res = NextResponse.json({ authed: true });
  res.cookies.set(STUDIO_COOKIE, studioToken(), COOKIE_OPTS);
  return res;
}

// DELETE /api/studio/auth — sign out
export async function DELETE() {
  const res = NextResponse.json({ authed: false });
  res.cookies.set(STUDIO_COOKIE, "", { ...COOKIE_OPTS, maxAge: 0 });
  return res;
}
