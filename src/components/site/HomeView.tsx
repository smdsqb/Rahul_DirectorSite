"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Film, Lock, NotebookPen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SiteView } from "./types";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

/* ——— quiet number counter (no bounce, no glow) ——— */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const dur = 1200;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return (
    <span ref={ref} className="font-display text-3xl md:text-4xl font-bold text-foreground">
      {val.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/* ——— the slate: one clean card, claps once, no gimmicks ——— */
function Slate() {
  const [clapped, setClapped] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setClapped(true), 1400);
    const iv = setInterval(() => {
      setClapped(false);
      setTimeout(() => setClapped(true), 700);
    }, 7000);
    return () => {
      clearTimeout(t1);
      clearInterval(iv);
    };
  }, []);

  return (
    <div className="w-full max-w-sm mx-auto select-none" aria-hidden>
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative rounded-2xl bg-ink text-paper border border-border overflow-hidden shadow-xl"
      >
        {/* clapper top — opens, then claps shut */}
        <div className="relative pt-1 px-1 origin-bottom-left">
          <motion.div
            animate={{ rotate: clapped ? 0 : -18 }}
            transition={
              clapped
                ? { type: "spring", stiffness: 500, damping: 14 }
                : { duration: 0.5, ease: "easeInOut" }
            }
            className="clapper-stripes h-9 rounded-t-xl rounded-b-sm border-b-2 border-black/60"
          />
        </div>

        {/* slate body */}
        <div className="px-7 pt-6 pb-7 font-mono text-sm space-y-3">
          <div className="flex justify-between text-paper/55 text-[11px] uppercase tracking-widest border-b border-paper/10 pb-3">
            <span>Production</span>
            <span>RCU Studios</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-paper/55 text-[11px] uppercase tracking-widest">Scene</span>
            <span className="font-display text-2xl text-primary">01</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-paper/55 text-[11px] uppercase tracking-widest">Take</span>
            <span className="font-display text-2xl text-paper">∞</span>
          </div>
          <div className="flex justify-between text-[11px] uppercase tracking-widest border-t border-paper/10 pt-3">
            <span className="text-paper/55">Director</span>
            <span className="text-paper font-semibold tracking-[0.3em]">BRUNGI R.</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function HomeView({
  onNavigate,
  notesCount,
}: {
  onNavigate: (v: SiteView) => void;
  notesCount: number;
}) {
  return (
    <div className="overflow-x-clip">
      {/* ——— HERO — centered, editorial ——— */}
      <section className="relative">
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 pt-16 pb-14 md:pt-24 md:pb-20 text-center">
          {/* studio ident — the chrome lockup, like a film studio logo card */}
          <motion.img
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0}
            src="/logo-full.svg"
            alt="RCU Studio — Cinematic Universe"
            className="w-40 md:w-52 mx-auto mb-8"
          />
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
            className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.32em] text-muted-foreground mb-6"
          >
            <Film className="h-3.5 w-3.5 text-primary" />
            An assistant director&apos;s studio
          </motion.p>
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={2}
            className="font-display text-5xl md:text-7xl font-black leading-[1.03] tracking-tight"
          >
            Stories are shot twice
            <span className="text-primary">.</span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={3}
            className="mt-5 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl mx-auto"
          >
            Once on set, once in the cut. RCU Studios is where Brungi Rahul keeps his
            work — and teaches the craft, one note at a time.
          </motion.p>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={4}
            className="mt-9 flex flex-wrap justify-center gap-3"
          >
            <Button size="lg" onClick={() => onNavigate("notes")} className="gap-2 group">
              Read Set Notes
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => onNavigate("about")} className="gap-2">
              About Rahul
            </Button>
          </motion.div>

          {/* the slate, centered under the words */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-14"
          >
            <Slate />
          </motion.div>
        </div>
      </section>

      {/* ——— CURRENT PRODUCTION ——— */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="rounded-2xl border border-border bg-card p-7 md:p-10"
        >
          <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-primary flex items-center gap-2">
            <span className="rec-dot h-2 w-2 rounded-full bg-red-500" />
            Currently in production
          </p>
          <h2 className="mt-4 font-display text-3xl md:text-4xl font-bold leading-tight">
            Untitled Short Film
            <span className="ml-3 inline-block align-middle rounded-md border border-dashed border-border text-muted-foreground text-xs font-mono tracking-[0.25em] px-2.5 py-1">
              TITLE SEALED
            </span>
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            A large-scale short film backed by a ₹25-crore production — the name stays in
            the vault until release. Rahul serves on the floor as{" "}
            <span className="text-foreground font-semibold">Assistant Director</span>,
            running schedules, blocking and the daily chaos of a real set.
          </p>
          <div className="mt-7 space-y-3 max-w-md">
            {[
              { label: "Pre-production", w: "100%", done: true },
              { label: "Principal photography", w: "100%", done: true },
              { label: "Post-production", w: "55%", done: false },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex justify-between text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-1.5">
                  <span>{s.label}</span>
                  <span>{s.done ? "WRAPPED" : "IN PROGRESS"}</span>
                </div>
                <div className="h-1 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: s.w }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.25 }}
                    className={`h-full rounded-full ${s.done ? "bg-emerald-500/70" : "bg-primary"}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ——— ABOUT TEASER + STATS ——— */}
      <section className="border-y border-border bg-secondary/40">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 md:py-20 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="font-display text-3xl md:text-4xl font-bold"
          >
            The person behind the studio
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="mt-4 text-muted-foreground leading-relaxed max-w-xl mx-auto"
          >
            Brungi Rahul is a sixteen-year-old filmmaker working as an Assistant Director
            in professional cinema. Between call sheets and night shoots, he writes{" "}
            <span className="text-foreground font-semibold">Set Notes</span> — short,
            honest lessons on scriptwriting, directing and production. No film school
            gatekeeping. Just what works, from someone standing on a real floor right now.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="mt-9 grid grid-cols-3 gap-6 max-w-md mx-auto"
          >
            <div>
              <Counter to={6} suffix="+" />
              <p className="text-[11px] text-muted-foreground mt-1.5 uppercase tracking-wider">
                Films &amp; shoots
              </p>
            </div>
            <div>
              <Counter to={notesCount} />
              <p className="text-[11px] text-muted-foreground mt-1.5 uppercase tracking-wider">
                Notes published
              </p>
            </div>
            <div>
              <Counter to={16} />
              <p className="text-[11px] text-muted-foreground mt-1.5 uppercase tracking-wider">
                Years young
              </p>
            </div>
          </motion.div>
          <Button variant="ghost" onClick={() => onNavigate("about")} className="mt-8 gap-2 text-primary hover:text-primary">
            <NotebookPen className="h-4 w-4" />
            Read the full story
          </Button>
        </div>
      </section>

      {/* ——— WHAT THE LESSONS COVER ——— */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-14 md:py-20">
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="font-display text-3xl md:text-4xl font-bold text-center"
        >
          What the lessons cover
        </motion.h2>
        <p className="text-center text-muted-foreground mt-3">
          Craft, broken down without the mystique.
        </p>
        <div className="mt-10 grid sm:grid-cols-3 gap-4">
          {[
            {
              title: "Scriptwriting",
              text: "Structure, dialogue that behaves like people, and rewriting as investigation.",
              tag: "SET NOTES",
            },
            {
              title: "Directing",
              text: "Working with actors, pacing a scene, and running a floor younger than your crew.",
              tag: "SET NOTES",
            },
            {
              title: "Production",
              text: "Shot lists, schedules, budgets — the invisible machinery that gets films made.",
              tag: "CUTTING ROOM",
            },
          ].map((c, i) => (
            <motion.button
              key={c.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              onClick={() => onNavigate(c.tag === "CUTTING ROOM" ? "premium" : "notes")}
              className="text-left rounded-xl border border-border bg-card p-6 hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold">{c.title}</h3>
                <Badge variant="outline" className="text-[9px] tracking-widest shrink-0">
                  {c.tag}
                </Badge>
              </div>
              <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed">{c.text}</p>
            </motion.button>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="mt-12 rounded-2xl border border-border bg-card px-8 py-10 text-center"
        >
          <h3 className="font-display text-2xl md:text-3xl font-bold">
            The free notes are the trailer. The Cutting Room is the film.
          </h3>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
            Deep-dive lessons, worksheets and real production breakdowns — for filmmakers
            who want to go past the basics.
          </p>
          <Button size="lg" className="mt-6 gap-2" onClick={() => onNavigate("premium")}>
            <Lock className="h-4 w-4" />
            Enter The Cutting Room
          </Button>
        </motion.div>
      </section>
    </div>
  );
}
