"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import Script from "next/script";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { watchMembership } from "@/lib/orders";
import { HomeView } from "./HomeView";
import { NotesView } from "./NotesView";
import { LessonReader } from "./LessonReader";
import { PremiumView } from "./PremiumView";
import { CheckoutView } from "./CheckoutView";
import { AboutView } from "./AboutView";
import { StudioView } from "./StudioView";
import { RCUAI } from "./RCUAI";
import { fetchPublishedPosts } from "@/lib/posts";
import type { Post, SiteView } from "./types";

const NAV: { id: SiteView; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "notes", label: "Set Notes" },
  { id: "premium", label: "The Cutting Room" },
  { id: "about", label: "About" },
];

export function SiteShell({ initialView = "home" }: { initialView?: SiteView }) {
  const [view, setView] = useState<SiteView>(initialView);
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
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-6">
          <button
            onClick={() => navigate("home")}
            className="flex items-center gap-3 group shrink-0"
            aria-label="Go to homepage"
          >
            <img
              src="/logo.svg"
              alt="RCU Studios logo"
              className="h-9 w-9 rounded-md transition-opacity group-hover:opacity-80"
            />
            <span className="text-left leading-none">
              <span className="font-display text-[17px] font-bold tracking-[0.14em] block">
                RCU STUDIOS
              </span>
              <span className="text-[8.5px] font-mono uppercase tracking-[0.34em] text-muted-foreground mt-1 block">
                Films &amp; Craft Notes
              </span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => navigate(n.id)}
                className={`text-[12px] font-semibold uppercase tracking-[0.18em] pb-1 border-b-2 transition-colors ${
                  view === n.id
                    ? "text-foreground border-primary"
                    : "text-muted-foreground border-transparent hover:text-foreground"
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>

          {/* mobile: compact dropdown-style row */}
          <nav className="flex md:hidden items-center gap-1" aria-label="Mobile navigation">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => navigate(n.id)}
                aria-current={view === n.id ? "page" : undefined}
                className={`px-2.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  view === n.id
                    ? "text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {n.id === "premium" ? "Cutting" : n.id === "notes" ? "Notes" : n.label}
              </button>
            ))}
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
            {view === "home" && (
              <HomeView onNavigate={navigate} notesCount={freePosts.length} premiumCount={premiumPosts.length} />
            )}
            {view === "notes" &&
              (activePost ? (
                <LessonReader
                  post={activePost}
                  isMember={isMember}
                  onBack={() => setActivePost(null)}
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
            {view === "about" && <AboutView onNavigate={navigate} />}
            {view === "studio" && <StudioView posts={posts} onPublished={fetchPosts} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* footer */}
      <footer className="mt-auto border-t border-border/70 bg-ink">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid sm:grid-cols-[1.4fr_1fr_1fr] gap-10">
            <div>
              <div className="flex items-center gap-3">
                <img src="/logo.svg" alt="RCU Studios logo" className="h-10 w-10 rounded-md" />
                <div>
                  <p className="font-display text-lg font-bold tracking-[0.14em] text-paper">
                    RCU STUDIOS
                  </p>
                  <p className="text-[8.5px] font-mono uppercase tracking-[0.34em] text-paper/50 mt-1">
                    Films &amp; Craft Notes
                  </p>
                </div>
              </div>
              <p className="mt-5 text-sm text-paper/60 leading-relaxed max-w-sm">
                Stories shot twice — once on set, once in the cut. Free Set Notes for
                everyone, deep cuts for members.
              </p>
            </div>
            <nav className="flex flex-col gap-2.5 text-sm" aria-label="Footer navigation">
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-paper/50 mb-1.5">
                Navigate
              </span>
              {NAV.map((n) => (
                <button
                  key={n.id}
                  onClick={() => navigate(n.id)}
                  className="text-left text-paper/70 hover:text-primary transition-colors w-fit"
                >
                  {n.label}
                </button>
              ))}
              <button
                onClick={() => navigate("studio")}
                className="text-left text-paper/70 hover:text-primary transition-colors w-fit"
              >
                Studio (owner)
              </button>
            </nav>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-paper/50 mb-3 block">
                Business
              </span>
              <ul className="space-y-2.5 text-sm text-paper/70">
                <li>Payments by UPI — GPay, Paytm, PhonePe</li>
                <li>Membership verified within 24 hours</li>
                <li>
                  <a
                    href="mailto:hello@directedbyrahul.site"
                    className="hover:text-primary transition-colors"
                  >
                    hello@directedbyrahul.site
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-5 border-t border-paper/10 flex flex-col sm:flex-row justify-between gap-2 text-xs text-paper/45">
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
