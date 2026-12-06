"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { watchMembership } from "@/lib/orders";
import { HomeView } from "./HomeView";
import { NotesView } from "./NotesView";
import { LessonReader } from "./LessonReader";
import { PremiumView } from "./PremiumView";
import { CheckoutView } from "./CheckoutView";
import { WorkView } from "./WorkView";
import { AboutView } from "./AboutView";
import { StudioView } from "./StudioView";
import { RCUAI } from "./RCUAI";
import { fetchPublishedPosts } from "@/lib/posts";
import type { Post, SiteView } from "./types";

const NAV: { id: SiteView; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "notes", label: "Set Notes" },
  { id: "premium", label: "The Cutting Room" },
];

/* Every view is a real URL now — navigation updates the address bar. */
const PATHS: Record<SiteView, string> = {
  home: "/",
  about: "/about",
  work: "/work",
  notes: "/notes",
  premium: "/premium",
  checkout: "/checkout",
  studio: "/studio",
};

export function SiteShell({ view }: { view: SiteView }) {
  const router = useRouter();
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);

  // auth + membership, lifted here so every view can gate on it
  const [user, setUser] = useState<User | null>(null);
  const [isMember, setIsMember] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsMember(false);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    return watchMembership(user.uid, setIsMember);
  }, [user]);

  const fetchPosts = useCallback(() => {
    fetchPublishedPosts()
      .then(setPosts)
      .catch((err) => {
        // Firestore not reachable / rules not open yet — site still renders, just empty.
        console.warn("Could not load posts from Firestore:", err?.code || err);
      });
  }, []);

  useEffect(fetchPosts, [fetchPosts]);

  /* Deep links: /notes?p=<id> opens the reader directly. */
  useEffect(() => {
    if (view !== "notes") return;
    const pid = new URLSearchParams(window.location.search).get("p");
    if (!pid) {
      setActivePost(null);
      return;
    }
    const p = posts.find((x) => x.id === pid);
    if (p) setActivePost(p);
  }, [view, posts]);

  const navigate = useCallback(
    (v: SiteView) => {
      setActivePost(null);
      router.push(PATHS[v]);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    },
    [router]
  );

  const openPost = useCallback(
    (p: Post) => {
      setActivePost(p);
      router.push(`/notes?p=${p.id}`);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    },
    [router]
  );

  const backToNotes = useCallback(() => {
    setActivePost(null);
    router.push("/notes");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [router]);

  const freePosts = posts.filter((p) => p.tier === "free");
  const premiumPosts = posts.filter((p) => p.tier === "premium");
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const showAds = view !== "home";

  return (
    <div className="min-h-screen flex flex-col">
      {/* header */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          <button
            onClick={() => navigate("home")}
            className="flex items-center gap-2.5 group shrink-0"
            aria-label="Go to homepage"
          >
            <img
              src="/logo.svg"
              alt="RCU Studios logo"
              className="h-8 w-8 rounded-lg transition-opacity group-hover:opacity-80"
            />
            <span className="font-display text-[15px] tracking-[-0.01em]">
              RCU Studios
            </span>
          </button>

          <nav
            className="hidden md:flex items-center gap-9"
            aria-label="Main navigation"
          >
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => navigate(n.id)}
                aria-current={view === n.id ? "page" : undefined}
                className={`text-xs transition-colors ${
                  view === n.id
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>

          {/* mobile: compact row */}
          <nav
            className="flex md:hidden items-center gap-4"
            aria-label="Mobile navigation"
          >
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => navigate(n.id)}
                aria-current={view === n.id ? "page" : undefined}
                className={`text-[11px] transition-colors ${
                  view === n.id
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {n.id === "premium"
                  ? "Cutting"
                  : n.id === "notes"
                    ? "Notes"
                    : n.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* main content */}
      <main className="flex-1">
        <motion.div
          key={activePost ? `post-${activePost.id}` : view}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          {view === "home" && (
            <HomeView
              onNavigate={navigate}
              notesCount={freePosts.length}
              premiumCount={premiumPosts.length}
            />
          )}
          {view === "notes" &&
            (activePost ? (
              <LessonReader
                post={activePost}
                isMember={isMember}
                onBack={backToNotes}
                onNavigate={navigate}
              />
            ) : (
              <NotesView posts={freePosts} onOpen={openPost} />
            ))}
          {view === "premium" && (
            <PremiumView
              premiumPosts={premiumPosts}
              isMember={isMember}
              onNavigate={navigate}
              onOpen={openPost}
            />
          )}
          {view === "checkout" && (
            <CheckoutView user={user} isMember={isMember} onNavigate={navigate} />
          )}
          {view === "work" && <WorkView onNavigate={navigate} />}
          {view === "about" && <AboutView onNavigate={navigate} />}
          {view === "studio" && <StudioView posts={posts} onPublished={fetchPosts} />}
        </motion.div>
      </main>

      {/* footer */}
      <footer className="mt-auto bg-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid sm:grid-cols-3 gap-10">
            <div>
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.svg"
                  alt="RCU Studios logo"
                  className="h-8 w-8 rounded-lg"
                />
                <p className="font-display text-[15px]">RCU Studios</p>
              </div>
              <p className="mt-4 text-xs text-muted-foreground leading-relaxed max-w-xs">
                The studio of Brungi Rahul, assistant director. Free notes for
                anyone learning the craft, and a paid library for people who
                want the full picture.
              </p>
            </div>
            <nav
              className="flex flex-col gap-2.5 text-xs"
              aria-label="Footer navigation"
            >
              <span className="text-foreground font-semibold mb-1">
                Explore
              </span>
              {NAV.map((n) => (
                <button
                  key={n.id}
                  onClick={() => navigate(n.id)}
                  className="text-left text-muted-foreground hover:text-foreground transition-colors w-fit"
                >
                  {n.label}
                </button>
              ))}
              <button
                onClick={() => navigate("studio")}
                className="text-left text-muted-foreground hover:text-foreground transition-colors w-fit"
              >
                Studio
              </button>
            </nav>
            <div>
              <span className="text-foreground font-semibold mb-1.5 block text-xs">
                Business
              </span>
              <ul className="space-y-2.5 text-xs text-muted-foreground">
                <li>Payments by UPI: GPay, Paytm, PhonePe</li>
                <li>Membership verified within 24 hours</li>
                <li>
                  <a
                    href="mailto:hello@directedbyrahul.site"
                    className="text-primary hover:underline"
                  >
                    hello@directedbyrahul.site
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-5 border-t border-border flex flex-col sm:flex-row justify-between gap-2 text-xs text-muted-foreground">
            <p>
              © {new Date().getFullYear()} RCU Studios · Brungi Rahul. All
              rights reserved.
            </p>
            <p>Written between shoots.</p>
          </div>
        </div>
      </footer>

      {/* RCU AI — Groq-powered chat, everywhere on the site */}
      <RCUAI posts={posts} />
    </div>
  );
}
