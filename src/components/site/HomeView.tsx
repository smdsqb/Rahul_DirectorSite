"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Film,
  Lock,
  NotebookPen,
  ScrollText,
} from "lucide-react";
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
    <span ref={ref} className="font-display text-4xl md:text-5xl text-foreground">
      {val.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/* ——— the slate: a clean, static credit card ——— */
function Slate() {
  return (
    <div className="w-full max-w-sm select-none" aria-hidden>
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative rounded-lg bg-ink text-paper border border-border overflow-hidden shadow-xl"
      >
        <div className="clapper-stripes h-8 border-b-2 border-black/60" />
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
            <span className="font-display text-2xl text-paper">01</span>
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
  premiumCount = 0,
}: {
  onNavigate: (v: SiteView) => void;
  notesCount: number;
  premiumCount?: number;
}) {
  return (
    <div className="overflow-x-clip">
      {/* ——— HERO — left-aligned editorial ——— */}
      <section className="relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-16 md:pt-20 md:pb-24 grid lg:grid-cols-[1.25fr_0.75fr] gap-12 items-center">
          <div>
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0}
              className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.32em] text-muted-foreground mb-6"
            >
              <Film className="h-3.5 w-3.5 text-primary" />
              An assistant director&apos;s studio
            </motion.p>
            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={1}
              className="font-display-lg text-6xl md:text-8xl uppercase"
            >
              Stories are
              <br />
              shot twice<span className="text-primary">.</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={2}
              className="mt-6 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl"
            >
              Once on set, once in the cut. RCU Studios is where Brungi Rahul
              keeps his work — and teaches the craft, one note at a time.
            </motion.p>
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={3}
              className="mt-9 flex flex-wrap gap-3"
            >
              <Button size="lg" onClick={() => onNavigate("work")} className="gap-2 group">
                See the work
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => onNavigate("notes")} className="gap-2">
                Read Set Notes
              </Button>
              <Button size="lg" variant="ghost" onClick={() => onNavigate("about")} className="gap-2">
                About Rahul
              </Button>
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="hidden lg:flex justify-end"
          >
            <Slate />
          </motion.div>
        </div>
        <div className="border-y border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap gap-x-8 gap-y-1 text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
            <span>SET NOTES — FREE</span>
            <span>THE CUTTING ROOM — MEMBERSHIP</span>
            <span>SCREENPLAYS — OPEN READING</span>
          </div>
        </div>
      </section>

      {/* ——— CURRENT PRODUCTION ——— */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="rounded-lg border border-border bg-card p-7 md:p-10"
        >
          <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-primary flex items-center gap-2">
            <span className="rec-dot h-2 w-2 rounded-full bg-red-500" />
            Currently in production
          </p>
          <h2 className="mt-4 font-display text-3xl md:text-4xl uppercase leading-tight">
            Untitled Short Film
            <span className="ml-3 inline-block align-middle rounded-md border border-dashed border-border text-muted-foreground text-xs font-mono tracking-[0.25em] px-2.5 py-1 normal-case">
              TITLE SEALED
            </span>
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed max-w-3xl">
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

      {/* ——— THE WORK ——— */}
      <section className="border-y border-border bg-secondary/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="font-display text-3xl md:text-4xl uppercase"
          >
            The writing is public
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="mt-8 grid md:grid-cols-[1fr_auto] gap-6 items-center rounded-lg bg-ink text-paper p-7 md:p-9"
          >
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-primary">
                Featured screenplay · free download
              </p>
              <h3 className="mt-3 font-display-lg text-3xl md:text-5xl uppercase leading-tight">
                Kahan Gaye Voh Log
              </h3>
              <p className="mt-3 text-paper/70 leading-relaxed max-w-2xl">
                A brilliant scholar from a broken village conquers India&apos;s top
                university campus, only to give up a lifetime of luxury to return
                home and wage a peaceful war against a ruthless political mafia.
              </p>
            </div>
            <Button
              size="lg"
              onClick={() => onNavigate("work")}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
            >
              <ScrollText className="h-4 w-4" />
              Open the script page
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ——— ABOUT TEASER + STATS ——— */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">
        <div className="grid lg:grid-cols-[1fr_1fr] gap-10 items-end">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="font-display text-3xl md:text-4xl uppercase leading-tight"
          >
            The person behind the studio
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="text-muted-foreground leading-relaxed"
          >
            Brungi Rahul is a sixteen-year-old filmmaker working as an Assistant
            Director in professional cinema. Between call sheets and night
            shoots, he writes{" "}
            <span className="text-foreground font-semibold">Set Notes</span> —
            short, honest lessons on scriptwriting, directing and production. No
            film school gatekeeping. Just what works, from someone standing on a
            real floor right now.
          </motion.p>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="mt-10 grid grid-cols-3 gap-6 max-w-xl border-t-2 border-foreground pt-8"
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
            <Counter to={premiumCount} />
            <p className="text-[11px] text-muted-foreground mt-1.5 uppercase tracking-wider">
              Member lessons
            </p>
          </div>
        </motion.div>
        <Button variant="ghost" onClick={() => onNavigate("about")} className="mt-8 gap-2 text-primary hover:text-primary">
          <NotebookPen className="h-4 w-4" />
          Read the full story
        </Button>
      </section>

      {/* ——— WHAT THE LESSONS COVER ——— */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 md:pb-20">
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="font-display text-3xl md:text-4xl uppercase"
        >
          What the lessons cover
        </motion.h2>
        <p className="text-muted-foreground mt-3">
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
              className="text-left rounded-lg border border-border bg-card p-6 hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg uppercase">{c.title}</h3>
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
          className="mt-12 rounded-lg bg-ink text-paper px-8 py-10"
        >
          <h3 className="font-display text-2xl md:text-3xl uppercase leading-tight">
            The free notes are the trailer.
            <br /> The Cutting Room is the film.
          </h3>
          <p className="mt-3 text-paper/70 max-w-lg">
            Deep-dive lessons, worksheets and real production breakdowns — for
            filmmakers who want to go past the basics.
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
