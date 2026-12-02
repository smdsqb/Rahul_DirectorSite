"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import Script from "next/script";
import { Clapperboard, Home, NotebookPen, Scissors } from "lucide-react";
import { HomeView } from "./HomeView";
import { NotesView } from "./NotesView";
import { LessonReader } from "./LessonReader";
import { PremiumView } from "./PremiumView";
import { StudioView } from "./StudioView";
import { RahulAI } from "./RahulAI";
import type { Post, SiteView } from "./types";

const NAV: { id: SiteView; label: string; icon?: React.ComponentType<{ className?: string }> }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "notes", label: "Set Notes", icon: NotebookPen },
  { id: "premium", label: "The Cutting Room", icon: Scissors },
];

export function SiteShell() {
  const [view, setView] = useState<SiteView>("home");
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const fetchPosts = useCallback(() => {
    fetch("/api/posts")
      .then((r) => r.json())
      .then((d) => setPosts(d.posts || []))
      .catch(() => {});
  }, []);

  useEffect(fetchPosts, [fetchPosts]);

  /* Private Studio entrance — no lock icon, no link anywhere on the site.
   * The Studio only opens when the visitor lands on the secret URL:
   *   https://yoursite.com/?key=<NEXT_PUBLIC_STUDIO_KEY>
   * The key is wiped from the address bar immediately after entry. */
  useEffect(() => {
    const t = setTimeout(() => {
      const key = new URLSearchParams(window.location.search).get("key");
      const studioKey = process.env.NEXT_PUBLIC_STUDIO_KEY || "slate-entry-2025";
      if (key && key === studioKey) {
        setActivePost(null);
        setView("studio");
        window.history.replaceState({}, "", window.location.pathname);
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const navigate = useCallback((v: SiteView) => {
    setActivePost(null);
    setView(v);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const openPost = useCallback(
    (p: Post) => {
      setActivePost(p);
      if (view !== "notes") setView("notes");
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    },
    [view]
  );

  const freePosts = posts.filter((p) => p.tier === "free");
  const premiumPosts = posts.filter((p) => p.tier === "premium");
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const showAds = view !== "home";

  return (
    <div className="min-h-screen flex flex-col">
      {/* film-strip scroll progress */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-1 origin-left z-50 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-400"
        aria-hidden
      />

      {/* AdSense loader — every view except the homepage */}
      {adsenseClient && showAds && (
        <Script
          async
          strategy="afterInteractive"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
          crossOrigin="anonymous"
        />
      )}

      {/* header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate("home")}
            className="flex items-center gap-2.5 group"
            aria-label="Go to homepage"
          >
            <span className="h-9 w-9 rounded-lg bg-ink text-amber-400 flex items-center justify-center group-hover:rotate-[-8deg] transition-transform">
              <Clapperboard className="h-5 w-5" />
            </span>
            <span className="text-left leading-none">
              <span className="font-display text-lg font-black tracking-wide block">RAHUL</span>
              <span className="text-[9px] font-mono uppercase tracking-[0.3em] text-muted-foreground">
                Director&apos;s Slate
              </span>
            </span>
          </button>

          <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main navigation">
            {NAV.map((n) => {
              const active = view === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => navigate(n.id)}
                  className={`relative rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-accent border border-primary/25"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative hidden sm:inline">{n.label}</span>
                  <span className="relative sm:hidden">{n.icon && <n.icon className="h-4 w-4" />}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* main content */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePost ? `post-${activePost.id}` : view}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {view === "home" && <HomeView onNavigate={navigate} notesCount={freePosts.length} />}
            {view === "notes" &&
              (activePost ? (
                <LessonReader post={activePost} onBack={() => setActivePost(null)} onNavigate={navigate} />
              ) : (
                <NotesView posts={freePosts} onOpen={openPost} />
              ))}
            {view === "premium" && <PremiumView premiumPosts={premiumPosts} />}
            {view === "studio" && <StudioView posts={posts} onPublished={fetchPosts} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* footer */}
      <footer className="mt-auto bg-ink text-paper/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row justify-between gap-6">
            <div>
              <p className="font-display text-xl font-black text-paper">RAHUL</p>
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-paper/50 mt-1">
                Director&apos;s Slate
              </p>
              <p className="mt-4 text-sm text-paper/60 max-w-sm leading-relaxed">
                Portfolio and lessons from an assistant director in film. Free notes for
                everyone, deep cuts for members.
              </p>
            </div>
            <nav className="flex flex-col gap-2 text-sm" aria-label="Footer navigation">
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-paper/50 mb-1">
                Navigate
              </span>
              {[
                { id: "home", label: "Home" },
                { id: "notes", label: "Set Notes" },
                { id: "premium", label: "The Cutting Room" },
              ].map((n) => (
                <button
                  key={n.id}
                  onClick={() => navigate(n.id as SiteView)}
                  className="text-left text-paper/70 hover:text-amber-400 transition-colors w-fit"
                >
                  {n.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="mt-8 pt-5 border-t border-paper/15 flex flex-col sm:flex-row justify-between gap-2 text-xs text-paper/50">
            <p>© {new Date().getFullYear()} Brungi Rahul. All rights reserved.</p>
            <p className="font-mono tracking-wider">SHOT ON SET · CUT WITH CARE</p>
          </div>
        </div>
      </footer>

      {/* Rahul AI — Groq-powered chat, everywhere on the site */}
      <RahulAI />

      {/* subtle film grain over everything */}
      <div className="film-grain" aria-hidden />
    </div>
  );
}
