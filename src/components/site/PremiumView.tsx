"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  FileSpreadsheet,
  Lock,
  LockOpen,
  Scissors,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "./AdSlot";
import { formatINR, PAYMENT } from "@/lib/payments";
import type { Post, SiteView } from "./types";

const PERKS = [
  "Long-form craft lessons (10–15 min reads)",
  "Worksheets: beat maps, shot-list templates, prep ledgers",
  "Real production breakdowns with real numbers",
  "New deep-dives after every major shoot",
];

export function PremiumView({
  premiumPosts,
  isMember,
  onNavigate,
  onOpen,
}: {
  premiumPosts: Post[];
  isMember: boolean;
  onNavigate: (v: SiteView) => void;
  onOpen: (p: Post) => void;
}) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="border-b-2 border-foreground pb-8"
      >
        <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-muted-foreground inline-flex items-center gap-2">
          <Scissors className="h-3.5 w-3.5 text-primary" />
          Members-only craft classes
        </p>
        <h1 className="font-display-lg text-5xl md:text-7xl uppercase mt-3">
          The Cutting Room
        </h1>
        <p className="mt-4 text-muted-foreground max-w-2xl leading-relaxed">
          Set Notes are the trailer. The Cutting Room is the film — deep-dive lessons,
          templates and the real decision-making behind productions, for filmmakers ready to
          go further.
        </p>
      </motion.div>

      <AdSlot label="Advertisement" className="mt-10" />

      <div className="mt-12 grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        {/* lessons */}
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-bold">
              {isMember ? "Your library" : "Inside right now"}
            </h2>
            {isMember && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-primary">
                <BadgeCheck className="h-3.5 w-3.5" /> Membership active
              </span>
            )}
          </div>
          <div className="mt-5 space-y-4">
            {premiumPosts.map((p, i) => {
              const locked = !isMember;
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: Math.min(i * 0.08, 0.4) }}
                  className="relative rounded-lg border border-border bg-card p-6 shadow-sm overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-3">
                    <Badge variant="outline" className="text-[10px] tracking-widest">
                      {p.category}
                    </Badge>
                    {locked ? (
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-primary">
                        <Lock className="h-3 w-3" /> Locked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-primary">
                        <LockOpen className="h-3 w-3" /> Unlocked
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3.5 font-display text-xl font-bold leading-snug">{p.title}</h3>
                  <p
                    className={`mt-2 text-sm text-muted-foreground leading-relaxed ${
                      locked ? "select-none blur-[3px]" : ""
                    }`}
                  >
                    {p.excerpt}
                    {locked ? " The first rule of pacing is the one nobody teaches…" : ""}
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{p.readMinutes} min read</span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      onClick={() => (locked ? onNavigate("checkout") : onOpen(p))}
                    >
                      {locked ? (
                        <>
                          <Lock className="h-3.5 w-3.5" /> Unlock
                        </>
                      ) : (
                        <>
                          <BookOpen className="h-3.5 w-3.5" /> Read lesson
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              );
            })}
            {premiumPosts.length === 0 && (
              <p className="text-muted-foreground text-sm">
                The first deep-dives are being cut as we speak. Enroll now and you&apos;ll
                get everything as it lands.
              </p>
            )}
          </div>
        </div>

        {/* pricing card */}
        <motion.aside
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="rounded-xl bg-ink text-paper p-7 shadow-xl lg:sticky lg:top-24"
        >
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.3em] text-amber-400">
            <BadgeCheck className="h-3.5 w-3.5" /> Membership
          </div>
          <p className="mt-4 font-display text-5xl font-bold">
            {formatINR(PAYMENT.amount)}
            <span className="text-base font-sans font-medium text-paper/60"> / year</span>
          </p>
          <p className="text-xs text-paper/60 mt-1">
            Less than a movie ticket. Priced for students on purpose.
          </p>
          <ul className="mt-6 space-y-3">
            {PERKS.map((perk) => (
              <li key={perk} className="flex gap-2.5 text-sm text-paper/85 leading-snug">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                {perk}
              </li>
            ))}
          </ul>
          <Button
            className="w-full mt-7 gap-2"
            size="lg"
            onClick={() => (isMember ? onNavigate("premium") : onNavigate("checkout"))}
          >
            {isMember ? (
              <>
                <BookOpen className="h-4 w-4" /> Open your library
              </>
            ) : (
              <>
                <FileSpreadsheet className="h-4 w-4" /> Enroll — {formatINR(PAYMENT.amount)}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
          <p className="mt-3 text-[11px] text-paper/50 text-center">
            Paid by UPI · GPay, Paytm, PhonePe accepted · Verified within 24h
          </p>
        </motion.aside>
      </div>
    </div>
  );
}
