import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  addDoc,
  updateDoc,
  where,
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

/** One published post by its slug. Used by the server-rendered note pages
 *  (/notes/<slug>) and the sitemap. Safe in Node: plain equality query. */
export async function fetchPostBySlug(slug: string): Promise<Post | null> {
  const snap = await getDocs(
    query(collection(fdb, POSTS), where("slug", "==", slug), limit(1))
  );
  if (snap.empty) return null;
  const d = snap.docs[0];
  const post = toPost(d.id, d.data());
  return post.published ? post : null;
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
export async function createPost(input: NewPostInput): Promise<void> {
  const now = serverTimestamp();
  await addDoc(collection(fdb, POSTS), {
    ...input,
    slug: slugify(input.title),
    published: true,
    createdAt: now,
    updatedAt: now,
  });
}

/** Save edits to an existing note (Studio edit flow). */
export async function updatePost(id: string, input: NewPostInput): Promise<void> {
  await updateDoc(doc(fdb, POSTS, id), {
    ...input,
    slug: slugify(input.title),
    updatedAt: serverTimestamp(),
  });
}

export async function deletePost(id: string): Promise<void> {
  await deleteDoc(doc(fdb, POSTS, id));
}

/* ————— photo uploads for note content —————
   Photos are resized in the browser (max 1600px, JPEG), then pushed to
   imgbb's free image API (NEXT_PUBLIC_IMGBB_KEY) and embedded in the note
   as ![image](url). No Firebase Storage, no billing plan needed. */

const IMGBB_ENDPOINT = "https://api.imgbb.com/1/upload";

async function compressImage(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const max = 1600;
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82)
    );
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file; // couldn't decode (e.g. exotic format) — upload as-is
  }
}

/** Upload one photo to imgbb and return its public URL. */
export async function uploadPostImage(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_KEY;
  if (!apiKey) {
    throw new Error(
      "Image hosting isn't set up yet. Grab a free API key at api.imgbb.com and add it as NEXT_PUBLIC_IMGBB_KEY in your Vercel environment variables, then redeploy."
    );
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("That file isn't an image.");
  }
  const blob = await compressImage(file);
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("Couldn't read that image."));
    reader.readAsDataURL(blob);
  });

  const body = new FormData();
  body.append("image", base64);
  const res = await fetch(
    `${IMGBB_ENDPOINT}?key=${encodeURIComponent(apiKey)}`,
    { method: "POST", body }
  );
  if (!res.ok) {
    throw new Error(`The image host refused the upload (HTTP ${res.status}).`);
  }
  const data = await res.json();
  const url: string | undefined = data?.data?.url;
  if (!url) {
    throw new Error("The image host didn't return a URL. Try again.");
  }
  return url;
}
