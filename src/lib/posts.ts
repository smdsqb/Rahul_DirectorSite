import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  addDoc,
} from "firebase/firestore";
import { fdb } from "./firebase";
import type { Post } from "@/components/site/types";

/*
 * Posts data layer — Cloud Firestore ("posts" collection).
 * Reads happen right from the browser: no server round-trip, no Postgres.
 */

const POSTS = "posts";

function toPost(id: string, data: Record<string, unknown>): Post {
  const created = data.createdAt as Timestamp | string | undefined;
  const updated = data.updatedAt as Timestamp | string | undefined;
  return {
    id,
    title: String(data.title ?? ""),
    slug: String(data.slug ?? ""),
    excerpt: String(data.excerpt ?? ""),
    content: String(data.content ?? ""),
    category: String(data.category ?? "Directing"),
    tier: data.tier === "premium" ? "premium" : "free",
    readMinutes: Number(data.readMinutes ?? 5),
    published: data.published !== false,
    createdAt:
      created instanceof Timestamp ? created.toDate().toISOString() : String(created ?? new Date().toISOString()),
    updatedAt:
      updated instanceof Timestamp ? updated.toDate().toISOString() : String(updated ?? new Date().toISOString()),
  };
}

export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 60) || `note-${Date.now().toString(36)}`
  );
}

/** All published posts, newest first. Single-field orderBy → no index needed. */
export async function fetchPublishedPosts(): Promise<Post[]> {
  const snap = await getDocs(query(collection(fdb, POSTS), orderBy("createdAt", "desc")));
  return snap.docs
    .map((d) => toPost(d.id, d.data()))
    .filter((p) => p.published);
}

export type NewPostInput = {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tier: "free" | "premium";
  readMinutes: number;
};

/** Publish a note from the Studio. Assumes signed-in user (rules enforce it). */
export async function createPost(input: NewPostInput): Promise<Post> {
  const now = serverTimestamp();
  const ref = await addDoc(collection(fdb, POSTS), {
    ...input,
    published: true,
    createdAt: now,
    updatedAt: now,
  });
  const snap = await getDocs(query(collection(fdb, POSTS), where("published", "==", true)));
  const fresh = snap.docs.find((d) => d.id === ref.id);
  return fresh ? toPost(fresh.id, fresh.data()) : { id: ref.id, slug: "", ...input, published: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
}

export async function deletePost(id: string): Promise<void> {
  await deleteDoc(doc(fdb, POSTS, id));
}
