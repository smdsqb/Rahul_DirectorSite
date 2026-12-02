"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Clapperboard, Film, PenLine, Lightbulb, Layers, ArrowRight, Lock, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SiteView } from "./types";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

/* ——— animated number counter ——— */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const dur = 1400;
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
    <span ref={ref} className="font-display text-4xl md:text-5xl font-bold text-foreground">
      {val.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/* ——— the clapperboard that claps ——— */
function ClapperboardArt() {
  const [clapped, setClapped] = useState(false);
  useEffect(() => {
    // clap once on load, then every 6 seconds — like a set that never sleeps
    const t1 = setTimeout(() => setClapped(true), 1400);
    const iv = setInterval(() => {
      setClapped(false);
      setTimeout(() => setClapped(true), 700);
    }, 6000);
    return () => {
      clearTimeout(t1);
      clearInterval(iv);
    };
  }, []);

  return (
    <div className="relative w-full max-w-md mx-auto select-none" aria-hidden>
      {/* spotlight glow */}
      <div className="spotlight-beam absolute -inset-16 rounded-full bg-[radial-gradient(closest-side,oklch(0.75_0.13_75/0.35),transparent)] blur-2xl" />

      <motion.div
        initial={{ opacity: 0, rotate: -4, scale: 0.9 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="relative rounded-2xl bg-ink text-paper shadow-[0_30px_60px_-20px_oklch(0.3_0.04_60/0.5)] border border-black/40 overflow-hidden"
      >
        {/* blinking rec */}
        <div className="absolute top-3 right-4 flex items-center gap-1.5 z-10">
          <span className="rec-dot h-2.5 w-2.5 rounded-full bg-red-600" />
          <span className="text-[10px] tracking-[0.2em] text-paper/70">REC</span>
        </div>

        {/* clapper top — opens then claps shut */}
        <div className="relative pt-1 px-1 origin-bottom-left">
          <motion.div
            animate={{ rotate: clapped ? 0 : -22 }}
            transition={
              clapped
                ? { type: "spring", stiffness: 500, damping: 14 }
                : { duration: 0.5, ease: "easeInOut" }
            }
            className="clapper-stripes h-10 rounded-t-xl rounded-b-sm border-b-4 border-black/60"
          />
        </div>

        {/* slate body */}
        <div className="px-6 pt-5 pb-6 font-mono text-sm space-y-2.5">
          <div className="flex justify-between text-paper/60 text-[11px] uppercase tracking-widest border-b border-paper/15 pb-2">
            <span>Production</span>
            <span>A+ Pictures</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-paper/60 text-[11px] uppercase tracking-widest">Scene</span>
            <span className="font-display text-2xl text-amber-400">01</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-paper/60 text-[11px] uppercase tracking-widest">Take</span>
            <span className="font-display text-2xl text-paper">∞</span>
          </div>
          <div className="flex justify-between text-[11px] uppercase tracking-widest border-t border-paper/15 pt-2">
            <span className="text-paper/60">Director</span>
            <span className="text-paper font-semibold tracking-[0.3em]">BRUNGI R.</span>
          </div>
        </div>
      </motion.div>

      {/* floating badges */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="absolute -bottom-5 -left-4 rounded-xl bg-card border border-border shadow-lg px-3.5 py-2 flex items-center gap-2"
      >
        <Ticket className="h-4 w-4 text-primary" />
        <span className="text-xs font-semibold">16 y/o · Assistant Director</span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.3, duration: 0.6 }}
        className="absolute -top-5 left-4 rounded-xl bg-primary text-primary-foreground shadow-lg px-3.5 py-2 text-xs font-bold tracking-wide"
      >
        ROLLING
      </motion.div>
    </div>
  );
}

/* ——— marquee of film terms ——— */
function Marquee() {
  const terms = ["ACTION", "CUT", "FRAME", "BLOCK", "LIGHT", "SCRIPT", "EDIT", "SCENE", "TAKE", "ROLL"];
  const row = [...terms, ...terms];
  return (
    <div className="bg-ink text-paper/90 border-y border-black/30 overflow-hidden py-3">
      <div className="marquee-track items-center gap-8">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center gap-8">
            {row.map((t, i) => (
              <span key={`${half}-${i}`} className="flex items-center gap-8 text-xs font-mono tracking-[0.35em] whitespace-nowrap">
                {t}
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400/80" />
              </span>
            ))}
          </div>
        ))}
      </div>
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
      {/* ——— HERO ——— */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.93_0.04_80/0.8),transparent_60%)]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-16 md:pt-24 md:pb-24 grid md:grid-cols-2 gap-12 md:gap-8 items-center">
          <div>
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0}
              className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.3em] text-muted-foreground mb-5"
            >
              <Film className="h-3.5 w-3.5 text-primary" />
              An assistant director&apos;s portfolio &amp; lesson archive
            </motion.p>
            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={1}
              className="font-display text-5xl md:text-7xl font-black leading-[1.02] tracking-tight"
            >
              Rahul
              <span className="text-primary">.</span>
              <span className="block mt-2 text-xl md:text-2xl font-semibold text-muted-foreground leading-snug">
                Brungi Rahul — assistant director. Stories are shot twice,
                <br className="hidden md:block" /> once on set, once in the cut.
              </span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={2}
              className="mt-6 text-muted-foreground leading-relaxed max-w-md"
            >
              Sixteen years old, already calling the floor on big productions. This is where I
              keep my work — and where I teach what I learn, one note at a time.
            </motion.p>
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={3}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Button size="lg" onClick={() => onNavigate("notes")} className="gap-2 group">
                Read Set Notes
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => onNavigate("premium")} className="gap-2">
                <Lock className="h-4 w-4 text-primary" />
                The Cutting Room
              </Button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2 }}
          >
            <ClapperboardArt />
          </motion.div>
        </div>
      </section>

      <Marquee />

      {/* ——— CURRENT PRODUCTION ——— */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="relative rounded-3xl bg-ink text-paper p-8 md:p-12 overflow-hidden shadow-2xl"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl" />
          <div className="grid md:grid-cols-[1fr_auto] gap-8 items-center">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-amber-400/90 mb-3 flex items-center gap-2">
                <span className="rec-dot h-2 w-2 rounded-full bg-red-500" />
                Currently in production
              </p>
              <h2 className="font-display text-3xl md:text-5xl font-bold leading-tight">
                Untitled Short Film
                <span className="ml-3 inline-block align-middle rounded-md border border-dashed border-paper/40 text-paper/60 text-xs font-mono tracking-[0.25em] px-2.5 py-1 rotate-[-2deg]">
                  TITLE SEALED
                </span>
              </h2>
              <p className="mt-4 text-paper/70 max-w-xl leading-relaxed">
                A large-scale short film backed by a ₹25-crore production — the name stays in
                the vault until release. Rahul serves on the floor as{" "}
                <span className="text-amber-400 font-semibold">Assistant Director</span>,
                running schedules, blocking and the daily chaos of a real set.
              </p>
              <div className="mt-6 space-y-3 max-w-md">
                {[
                  { label: "Pre-production", w: "100%", done: true },
                  { label: "Principal photography", w: "100%", done: true },
                  { label: "Post-production", w: "55%", done: false },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-[11px] font-mono uppercase tracking-widest text-paper/60 mb-1">
                      <span>{s.label}</span>
                      <span>{s.done ? "WRAPPED" : "IN PROGRESS"}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-paper/15 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: s.w }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                        className={`h-full rounded-full ${s.done ? "bg-emerald-500/80" : "bg-amber-400"}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="hidden md:block">
              <motion.div
                animate={{ rotate: [0, -3, 3, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="rounded-2xl border border-paper/20 bg-paper/5 backdrop-blur px-6 py-8 text-center"
              >
                <Clapperboard className="h-10 w-10 mx-auto text-amber-400" />
                <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.3em] text-paper/60">
                  Release
                </p>
                <p className="font-display text-2xl">Coming soon</p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ——— ABOUT + STATS ——— */}
      <section className="bg-secondary/60 border-y border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24 grid md:grid-cols-[auto_1fr] gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative mx-auto"
          >
            <div className="h-36 w-36 rounded-3xl bg-ink text-paper flex items-center justify-center shadow-xl rotate-[-3deg]">
              <span className="font-display text-6xl font-black">R</span>
              <span className="absolute bottom-3 right-3 h-3.5 w-3.5 rounded-full bg-red-500 rec-dot" />
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold">The person behind the slate</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed max-w-2xl">
              Brungi Rahul is a sixteen-year-old filmmaker working as an Assistant Director in
              professional cinema. Between call sheets and night shoots, he writes{" "}
              <span className="text-foreground font-semibold">Set Notes</span> — short,
              honest lessons on scriptwriting, directing and production for people who are
              starting exactly where he is. No film school gatekeeping. Just what works,
              from someone standing on a real floor right now.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-6 max-w-md">
              <div>
                <Counter to={6} suffix="+" />
                <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Films &amp; shoots</p>
              </div>
              <div>
                <Counter to={notesCount} />
                <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Notes published</p>
              </div>
              <div>
                <Counter to={16} />
                <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Years young</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ——— WHAT I TEACH ——— */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-display text-3xl md:text-4xl font-bold text-center"
        >
          What the lessons cover
        </motion.h2>
        <p className="text-center text-muted-foreground mt-3">
          Craft, broken down without the mystique.
        </p>
        <div className="mt-10 grid sm:grid-cols-3 gap-5">
          {[
            {
              icon: PenLine,
              title: "Scriptwriting",
              text: "Structure, dialogue that behaves like people, and rewriting as investigation.",
              tag: "SET NOTES",
            },
            {
              icon: Lightbulb,
              title: "Directing",
              text: "Working with actors, pacing a scene, and running a floor younger than your crew.",
              tag: "SET NOTES",
            },
            {
              icon: Layers,
              title: "Production",
              text: "Shot lists, schedules, budgets — the invisible machinery that gets films made.",
              tag: "CUTTING ROOM",
            },
          ].map((c, i) => (
            <motion.button
              key={c.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              onClick={() => onNavigate(c.tag === "CUTTING ROOM" ? "premium" : "notes")}
              className="text-left rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-lg hover:border-primary/40 transition-colors"
            >
              <div className="h-11 w-11 rounded-xl bg-accent flex items-center justify-center mb-4">
                <c.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">{c.title}</h3>
                <Badge variant="outline" className="text-[10px] tracking-widest">
                  {c.tag}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{c.text}</p>
            </motion.button>
          ))}
        </div>

        {/* CTA band */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-14 rounded-3xl border border-primary/30 bg-accent/70 px-8 py-10 text-center"
        >
          <h3 className="font-display text-2xl md:text-3xl font-bold">
            The free notes are the trailer. The Cutting Room is the film.
          </h3>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            Deep-dive lessons, worksheets and real production breakdowns — for filmmakers who
            want to go past the basics.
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
