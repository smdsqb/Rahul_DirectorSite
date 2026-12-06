"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Lock, NotebookPen, ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SiteView } from "./types";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

/* ——— quiet number counter ——— */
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
      {/* ——— HERO: slow autonomous aurora gradient ——— */}
      <section className="relative overflow-hidden">
        <div className="aurora" aria-hidden />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-24 md:pt-28 md:pb-36">
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0}
            className="text-[17px] text-muted-foreground"
          >
            The studio of Brungi Rahul
          </motion.p>
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
            className="font-display-lg text-5xl md:text-7xl mt-3 max-w-3xl"
          >
            Stories are shot twice.
          </motion.h1>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={2}
            className="mt-6 text-lg md:text-[21px] text-muted-foreground leading-relaxed max-w-xl"
          >
            Once on set, once in the edit. RCU Studios is where a working
            assistant director keeps his films and writes down what he
            learns on real shoots, so you don't have to learn it the hard
            way.
          </motion.p>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={3}
            className="mt-9 flex flex-wrap items-center gap-6"
          >
            <Button size="lg" onClick={() => onNavigate("work")} className="gap-2 group">
              See the work
            </Button>
            <button
              onClick={() => onNavigate("notes")}
              className="text-primary text-[15px] hover:underline underline-offset-4"
            >
              Read Set Notes ›
            </button>
            <button
              onClick={() => onNavigate("about")}
              className="text-primary text-[15px] hover:underline underline-offset-4"
            >
              About Rahul ›
            </button>
          </motion.div>
        </div>
      </section>

      {/* ——— QUICK LINKS STRIP ——— */}
      <section className="border-y border-border bg-secondary/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap gap-x-10 gap-y-2 text-sm">
          <button
            onClick={() => onNavigate("notes")}
            className="text-foreground hover:text-primary transition-colors"
          >
            Set Notes: free lessons
          </button>
          <button
            onClick={() => onNavigate("premium")}
            className="text-foreground hover:text-primary transition-colors"
          >
            The Cutting Room: membership
          </button>
          <button
            onClick={() => onNavigate("work")}
            className="text-foreground hover:text-primary transition-colors"
          >
            Screenplays: open reading
          </button>
        </div>
      </section>

      {/* ——— CURRENT PRODUCTION ——— */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl bg-secondary p-8 md:p-14"
        >
          <div className="aurora-b" aria-hidden />
          <div className="relative">
          <p className="text-sm text-primary flex items-center gap-2 font-medium">
            <span className="rec-dot h-2 w-2 rounded-full bg-destructive" />
            Currently in production
          </p>
          <h2 className="mt-4 font-display text-3xl md:text-5xl leading-tight">
            Untitled Short Film
            <span className="ml-3 inline-block align-middle rounded-full bg-background text-muted-foreground text-xs px-3.5 py-1.5 font-normal">
              Title sealed until release
            </span>
          </h2>
          <p className="mt-5 text-muted-foreground leading-relaxed max-w-3xl text-[17px]">
            A large-scale, studio-backed production. The name stays under
            wraps until release. Rahul serves on the floor as{" "}
            <span className="text-foreground font-semibold">Assistant
            Director</span>, running schedules, blocking and the daily
            rhythm of a real set.
          </p>
          <div className="mt-9 space-y-4 max-w-md">
            {[
              { label: "Pre-production", w: "100%", done: true },
              { label: "Principal photography", w: "100%", done: true },
              { label: "Post-production", w: "55%", done: false },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>{s.label}</span>
                  <span>{s.done ? "Wrapped" : "In progress"}</span>
                </div>
                <div className="h-1.5 rounded-full bg-background overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: s.w }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.25 }}
                    className={`h-full rounded-full ${s.done ? "bg-foreground/30" : "bg-primary"}`}
                  />
                </div>
              </div>
            ))}
          </div>
          </div>
        </motion.div>
      </section>

      {/* ——— FEATURED SCREENPLAY: full-bleed dark section ——— */}
      <section className="bg-ink text-paper">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-sm text-paper/60">Featured screenplay · free download</p>
            <h2 className="mt-4 font-display-lg text-4xl md:text-6xl leading-tight max-w-3xl">
              Kahan Gaye Voh Log
            </h2>
            <p className="mt-5 text-paper/70 leading-relaxed max-w-2xl text-[17px]">
              A brilliant scholar from a broken village conquers India&apos;s
              top university campus, only to give up a lifetime of luxury to
              return home and wage a peaceful war against a ruthless political
              mafia.
            </p>
            <Button
              size="lg"
              onClick={() => onNavigate("work")}
              className="mt-8 gap-2"
            >
              <ScrollText className="h-4 w-4" />
              Read the screenplay
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ——— ABOUT TEASER + STATS ——— */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <div className="grid lg:grid-cols-[1fr_1fr] gap-10 items-end">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="font-display text-3xl md:text-5xl leading-tight"
          >
            The person behind the studio
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="text-muted-foreground leading-relaxed text-[17px]"
          >
            Brungi Rahul is a sixteen-year-old filmmaker working as an
            Assistant Director in professional cinema. Between call sheets
            and night shoots, he writes{" "}
            <span className="text-foreground font-semibold">Set Notes</span>:
            short, practical lessons on scriptwriting, directing and
            production, taken straight from real floors. It's what works,
            written by someone standing on a set right now.
          </motion.p>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="mt-12 grid grid-cols-3 gap-6 max-w-xl"
        >
          <div className="border-t border-border pt-6">
            <Counter to={6} suffix="+" />
            <p className="text-xs text-muted-foreground mt-2">Films &amp; shoots</p>
          </div>
          <div className="border-t border-border pt-6">
            <Counter to={notesCount} />
            <p className="text-xs text-muted-foreground mt-2">Notes published</p>
          </div>
          <div className="border-t border-border pt-6">
            <Counter to={premiumCount} />
            <p className="text-xs text-muted-foreground mt-2">Member lessons</p>
          </div>
        </motion.div>
        <button
          onClick={() => onNavigate("about")}
          className="mt-10 text-primary text-[15px] hover:underline underline-offset-4 inline-flex items-center gap-1.5"
        >
          <NotebookPen className="h-4 w-4" />
          Read the full story
        </button>
      </section>

      {/* ——— WHAT THE LESSONS COVER ——— */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 md:pb-24">
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="font-display text-3xl md:text-5xl"
        >
          What the lessons cover
        </motion.h2>
        <p className="text-muted-foreground mt-3 text-[17px]">
          Every one of these came out of an actual shoot, not a classroom.
        </p>
        <div className="mt-10 grid sm:grid-cols-3 gap-5">
          {[
            {
              title: "Scriptwriting",
              text: "Story structure, dialogue that sounds like real people, and how to actually finish a rewrite.",
              tag: "Set Notes",
              to: "notes" as SiteView,
            },
            {
              title: "Directing",
              text: "Working with actors, pacing a scene, and running a floor younger than your crew.",
              tag: "Set Notes",
              to: "notes" as SiteView,
            },
            {
              title: "Production",
              text: "Shot lists, schedules, budgets: the unglamorous stuff that gets a film made.",
              tag: "Cutting Room",
              to: "premium" as SiteView,
            },
          ].map((c, i) => (
            <motion.button
              key={c.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              onClick={() => onNavigate(c.to)}
              className="text-left rounded-3xl bg-secondary p-8 transition-transform duration-300 hover:scale-[1.02]"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl">{c.title}</h3>
                <span className="text-xs text-muted-foreground shrink-0">
                  {c.tag}
                </span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                {c.text}
              </p>
            </motion.button>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="mt-16 rounded-3xl bg-ink text-paper px-8 py-12 md:px-14 md:py-16"
        >
          <h3 className="font-display text-2xl md:text-4xl leading-tight max-w-2xl">
            Ready to go past the basics?
          </h3>
          <p className="mt-4 text-paper/70 max-w-lg text-[17px]">
            The Cutting Room is the paid side of the studio: long-form
            lessons, worksheets and the real numbers behind productions.
          </p>
          <Button size="lg" className="mt-8 gap-2" onClick={() => onNavigate("premium")}>
            <Lock className="h-4 w-4" />
            Explore The Cutting Room
          </Button>
        </motion.div>
      </section>
    </div>
  );
}
