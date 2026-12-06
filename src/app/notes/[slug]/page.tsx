import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchPostBySlug } from "@/lib/posts";
import { RichText } from "@/components/site/RichText";

/* Server-rendered note pages (/notes/<slug>). Google gets real crawlable
 * HTML per note: unique title, description, canonical URL and Article
 * structured data. Premium notes stay locked (excerpt only) so paid
 * content never leaks to search engines. Revalidated every 10 minutes. */

export const revalidate = 600;

const SITE_URL = "https://www.directedbyrahul.site";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPostBySlug(slug).catch(() => null);
  if (!post) {
    return { title: "Note not found", robots: { index: false, follow: false } };
  }
  return {
    title: post.title,
    description: post.excerpt || post.content.slice(0, 155),
    alternates: { canonical: `/notes/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt || post.content.slice(0, 155),
      url: `${SITE_URL}/notes/${slug}`,
      type: "article",
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt,
      authors: ["Brungi Rahul"],
    },
  };
}

export default async function NotePage({ params }: Params) {
  const { slug } = await params;
  const post = await fetchPostBySlug(slug).catch(() => null);
  if (!post) notFound();

  const locked = post.tier === "premium";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    author: {
      "@type": "Person",
      name: "Brungi Rahul",
      jobTitle: "Assistant Director",
      url: SITE_URL,
    },
    publisher: { "@type": "Organization", name: "RCU Studios" },
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    articleSection: post.category,
    isAccessibleForFree: !locked,
    ...(locked
      ? { hasPart: { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".note-body" } }
      : {}),
    mainEntityOfPage: `${SITE_URL}/notes/${slug}`,
  };

  return (
    <main className="min-h-dvh bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* slim top bar so the article page still feels like the site */}
      <header className="border-b border-border bg-background/80">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="font-display text-lg tracking-tight">
            RCU Studios
          </Link>
          <Link
            href="/notes"
            className="rounded-full border border-border px-4 py-1.5 text-sm font-semibold hover:border-primary/50 transition-colors"
          >
            All Set Notes
          </Link>
        </div>
      </header>

      <article className="max-w-3xl mx-auto px-6 py-12 md:py-16">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-border px-3 py-1 text-[10px] tracking-widest text-muted-foreground">
            {post.category.toUpperCase()}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-[10px] tracking-widest ${
              locked ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
            }`}
          >
            {locked ? "CUTTING ROOM" : "SET NOTES"}
          </span>
        </div>

        <h1 className="mt-5 font-display text-4xl md:text-5xl leading-[1.08] tracking-tight">
          {post.title}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">{post.excerpt}</p>
        <p className="mt-5 text-xs font-mono tracking-wider text-muted-foreground">
          By Rahul · {post.readMinutes} min read ·{" "}
          {new Date(post.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </p>

        <div className="note-body mt-8 pt-8 border-t border-border text-[15px]">
          {locked ? (
            <div className="rounded-2xl border border-border bg-secondary p-8 text-center">
              <p className="font-display text-2xl">This one lives in The Cutting Room</p>
              <p className="mt-3 text-muted-foreground leading-relaxed">
                The full note is part of the paid lesson library. Join once and
                every deep dive unlocks, on every device.
              </p>
              <Link
                href="/premium"
                className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Unlock The Cutting Room
              </Link>
            </div>
          ) : (
            <RichText content={post.content} />
          )}
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-wrap gap-3">
          <Link
            href={`/notes?p=${post.id}`}
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Read in the full site
          </Link>
          <Link
            href="/notes"
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:border-primary/50 transition-colors"
          >
            More notes
          </Link>
        </div>
      </article>
    </main>
  );
}
