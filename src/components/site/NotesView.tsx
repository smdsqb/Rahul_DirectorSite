"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { ArrowUpRight, Clock, NotebookPen, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "./AdSlot";
import type { Post } from "./types";

export function NotesView({ posts, onOpen }: { posts: Post[]; onOpen: (p: Post) => void }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string>("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((p) => p.category)))],
    [posts]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (cat === "All" || p.category === cat) &&
        (!q ||
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q))
    );
  }, [posts, query, cat]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
          <NotebookPen className="h-3.5 w-3.5 text-primary" />
          Free lessons from the floor
        </p>
        <h1 className="font-display-lg text-5xl md:text-7xl uppercase mt-3">Set Notes</h1>
        <p className="mt-4 text-muted-foreground max-w-2xl leading-relaxed">
          Not blogs — <span className="text-foreground font-semibold">notes</span>. Everything I
          learn on real productions, written up as short, usable lessons on scriptwriting,
          directing and production. Free for anyone starting out.
        </p>
      </motion.div>

      <AdSlot label="Advertisement" className="mt-10" />

      {/* filters */}
      <div className="mt-10 flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes…"
            className="pl-9 bg-card"
            aria-label="Search notes"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                cat === c
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* grid */}
      {filtered.length === 0 ? (
        <p className="mt-16 text-center text-muted-foreground">
          No notes match that search — yet. New ones drop after every shoot.
        </p>
      ) : (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p, i) => (
            <motion.article
              key={p.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: Math.min(i * 0.07, 0.4) }}
              whileHover={{ y: -6 }}
              className="group cursor-pointer rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-xl hover:border-primary/40 transition-colors flex flex-col"
              onClick={() => onOpen(p)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && onOpen(p)}
              aria-label={`Read note: ${p.title}`}
            >
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-[10px] tracking-widest">
                  {p.category}
                </Badge>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold leading-snug group-hover:text-primary transition-colors">
                {p.title}
              </h2>
              <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed line-clamp-3 flex-1">
                {p.excerpt}
              </p>
              <div className="mt-5 pt-4 border-t border-border/70 flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                {p.readMinutes} min read ·{" "}
                {new Date(p.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
