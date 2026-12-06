import type { MetadataRoute } from "next";
import { fetchPublishedPosts } from "@/lib/posts";

/* Sitemap for search engines: the static pages, plus every published note
 * as its own crawlable page (/notes/<slug>). If Firestore can't be reached
 * at build/render time we still emit the static pages, never an error. */
const SITE = "https://www.directedbyrahul.site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: SITE,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE}/work`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE}/notes`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE}/premium`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  try {
    const posts = await fetchPublishedPosts();
    const seen = new Set<string>();
    const noteEntries: MetadataRoute.Sitemap = [];
    for (const p of posts) {
      if (!p.slug || seen.has(p.slug)) continue;
      seen.add(p.slug);
      noteEntries.push({
        url: `${SITE}/notes/${p.slug}`,
        lastModified: new Date(p.updatedAt || p.createdAt),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
    return [...staticEntries, ...noteEntries];
  } catch {
    // Firestore unreachable → static pages only. Better than a broken sitemap.
    return staticEntries;
  }
}
