import { createHash } from "crypto";

export const STUDIO_COOKIE = "slate_studio";

/**
 * The Studio (admin) password. Override with the STUDIO_PASSWORD
 * environment variable in production. Change it before going live.
 */
export function studioPassword(): string {
  return process.env.STUDIO_PASSWORD || "slate-entry-2025";
}

/** Session token derived from the password — cookie value clients must hold. */
export function studioToken(): string {
  return createHash("sha256")
    .update(`rahul-studio::${studioPassword()}`)
    .digest("hex");
}

export function isStudioAuthed(req: Request): boolean {
  const cookies = req.headers.get("cookie") || "";
  for (const pair of cookies.split(";")) {
    const [name, ...rest] = pair.trim().split("=");
    if (name === STUDIO_COOKIE && rest.join("=") === studioToken()) {
      return true;
    }
  }
  return false;
}
