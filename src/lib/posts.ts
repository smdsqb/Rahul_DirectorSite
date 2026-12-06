import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  addDoc,
  updateDoc,
} from "firebase/firestore";
import {
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import { fdb, storage } from "./firebase";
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
   Photos are resized in the browser (max 1600px, JPEG), pushed to Cloud
   Storage under post-images/, and embedded in the note as ![image](url). */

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

/** Upload one photo and return its public URL. Requires signed-in user. */
export async function uploadPostImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("That file isn't an image.");
  }
  const blob = await compressImage(file);
  const safe =
    file.name
      .toLowerCase()
      .replace(/[^a-z0-9.\-_]/g, "-")
      .slice(-60) || "photo.jpg";
  const path = `post-images/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}-${safe}`;
  const r = ref(storage, path);
  await uploadBytes(r, blob, {
    contentType: blob.type || file.type || "image/jpeg",
  });
  return getDownloadURL(r);
}
