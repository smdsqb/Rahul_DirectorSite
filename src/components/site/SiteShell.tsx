"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import Script from "next/script";
import { Home, NotebookPen, Scissors, User } from "lucide-react";
import { HomeView } from "./HomeView";
import { NotesView } from "./NotesView";
import { LessonReader } from "./LessonReader";
import { PremiumView } from "./PremiumView";
import { AboutView } from "./AboutView";
import { StudioView } from "./StudioView";
import { RCUAI } from "./RCUAI";
import { fetchPublishedPosts } from "@/lib/posts";
import type { Post, SiteView } from "./types";

const NAV: { id: SiteView; label: string; icon?: React.ComponentType<{ className?: string }> }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "notes", label: "Set Notes", icon: NotebookPen },
  { id: "premium", label: "The Cutting Room", icon: Scissors },
  { id: "about", label: "About", icon: User },
];

export function SiteShell({ initialView = "home" }: { initialView?: SiteView }) {
  const [view, setView] = useState<SiteView>(initialView);
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const fetchPosts = useCallback(() => {
    fetchPublishedPosts()
      .then(setPosts)
      .catch((err) => {
        // Firestore not reachable / rules not open yet — site still renders, just empty.
        console.warn("Could not load posts from Firestore:", err?.code || err);
      });
  }, []);

  useEffect(fetchPosts, [fetchPosts]);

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
      {/* reading progress */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-px origin-left z-50 bg-primary"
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
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate("home")}
            className="flex items-center gap-3 group"
            aria-label="Go to homepage"
          >
            { }
            <img
              src="/logo.svg"
              alt="RCU Studios logo"
              className="h-9 w-9 rounded-xl transition-transform group-hover:scale-105"
            />
            <span className="text-left leading-none">
              <span className="font-display text-lg font-black tracking-[0.08em] block">
                RCU STUDIOS
              </span>
              <span className="text-[9px] font-mono uppercase tracking-[0.32em] text-muted-foreground mt-0.5 block">
                Brungi Rahul · Films &amp; Notes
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
                      className="absolute inset-0 rounded-full bg-secondary border border-primary/25"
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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {view === "home" && <HomeView onNavigate={navigate} notesCount={freePosts.length} />}
            {view === "notes" &&
              (activePost ? (
                <LessonReader post={activePost} onBack={() => setActivePost(null)} onNavigate={navigate} />
              ) : (
                <NotesView posts={freePosts} onOpen={openPost} />
              ))}
            {view === "premium" && <PremiumView premiumPosts={premiumPosts} />}
            {view === "about" && <AboutView onNavigate={navigate} />}
            {view === "studio" && <StudioView posts={posts} onPublished={fetchPosts} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* footer */}
      <footer className="mt-auto border-t border-border/70 bg-ink">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col sm:flex-row justify-between gap-8">
            <div className="max-w-sm">
              <div className="flex items-center gap-3">
                { }
                <img src="/logo.svg" alt="RCU Studios logo" className="h-10 w-10 rounded-xl" />
                <div>
                  <p className="font-display text-lg font-black tracking-[0.08em] text-paper">
                    RCU STUDIOS
                  </p>
                  <p className="text-[9px] font-mono uppercase tracking-[0.32em] text-paper/50 mt-0.5">
                    Brungi Rahul · Films &amp; Notes
                  </p>
                </div>
              </div>
              <p className="mt-5 text-sm text-paper/60 leading-relaxed">
                Stories shot twice — once on set, once in the cut. Free Set Notes for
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
                { id: "about", label: "About" },
              ].map((n) => (
                <button
                  key={n.id}
                  onClick={() => navigate(n.id as SiteView)}
                  className="text-left text-paper/70 hover:text-primary transition-colors w-fit"
                >
                  {n.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="mt-10 pt-5 border-t border-paper/10 flex flex-col sm:flex-row justify-between gap-2 text-xs text-paper/45">
            <p>© {new Date().getFullYear()} RCU Studios · Brungi Rahul. All rights reserved.</p>
            <p className="font-mono tracking-[0.25em]">SHOT ON SET · CUT WITH CARE</p>
          </div>
        </div>
      </footer>

      {/* RCU AI — Groq-powered chat, everywhere on the site */}
      <RCUAI />

      {/* subtle film grain over everything */}
      <div className="film-grain" aria-hidden />
    </div>
  );
}
