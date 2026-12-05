"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Clock, CalendarDays, Lock, NotebookPen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RichText } from "./RichText";
import { AdSlot } from "./AdSlot";
import { formatINR, PAYMENT } from "@/lib/payments";
import type { Post, SiteView } from "./types";

export function LessonReader({
  post,
  isMember,
  onBack,
  onNavigate,
}: {
  post: Post;
  isMember: boolean;
  onBack: () => void;
  onNavigate: (v: SiteView) => void;
}) {
  const locked = post.tier === "premium" && !isMember;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
        <Button variant="ghost" onClick={onBack} className="gap-2 -ml-2">
          <ArrowLeft className="h-4 w-4" />
          Back to the notes
        </Button>
      </motion.div>

      <motion.article
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.08 }}
        className="mt-8 rounded-xl border border-border bg-card shadow-sm p-6 md:p-10"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="text-[10px] tracking-widest">
            {post.category}
          </Badge>
          <Badge className="text-[10px] tracking-widest bg-primary text-primary-foreground">
            {post.tier === "premium" ? "CUTTING ROOM" : "SET NOTES"}
          </Badge>
        </div>
        <h1 className="mt-5 font-display text-3xl md:text-5xl font-bold leading-tight tracking-tight">
          {post.title}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">{post.excerpt}</p>
        <div className="mt-6 pt-5 border-t border-border flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground font-mono uppercase tracking-wider">
          <span className="flex items-center gap-1.5">
            <NotebookPen className="h-3.5 w-3.5" /> By Rahul
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {post.readMinutes} min read
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            {new Date(post.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>

        {locked ? (
          /* ——— paywall ——— */
          <div className="mt-10 rounded-xl border border-primary/30 bg-secondary/50 p-8 text-center">
            <Lock className="h-8 w-8 text-primary mx-auto" />
            <h2 className="mt-4 font-display text-2xl font-bold">
              This lesson lives in The Cutting Room
            </h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
              Members read the full lesson plus every worksheet and production
              breakdown. Membership is {formatINR(PAYMENT.amount)} a year — less than a
              movie ticket.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button size="lg" onClick={() => onNavigate("checkout")}>
                Unlock with membership
              </Button>
              <Button size="lg" variant="outline" onClick={() => onNavigate("premium")}>
                See what&apos;s inside
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-8 text-[15px] md:text-base">
            <RichText content={post.content} />
          </div>
        )}
      </motion.article>

      {!locked && (
        <>
          <AdSlot label="Advertisement" className="mt-8" />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-10 rounded-xl bg-ink text-paper p-8 text-center"
          >
            <p className="font-display text-2xl font-bold">Want the deeper cuts?</p>
            <p className="mt-2 text-paper/70 text-sm">
              The Cutting Room holds the long-form lessons, worksheets and production breakdowns.
            </p>
            <Button className="mt-5" onClick={() => onNavigate("premium")}>
              Take me there
            </Button>
          </motion.div>
        </>
      )}
    </div>
  );
}
