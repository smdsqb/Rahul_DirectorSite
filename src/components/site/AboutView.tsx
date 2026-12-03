"use client";

import { motion } from "framer-motion";
import { ArrowRight, Clapperboard, Film, Lock, NotebookPen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SiteView } from "./types";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const TIMELINE = [
  {
    year: "Now",
    title: "Assistant Director — Untitled Short Film",
    text: "Serving on the floor of a ₹25-crore production. Call sheets, blocking, schedules, and the daily chaos of a real set. The title stays sealed until release.",
  },
  {
    year: "Along the way",
    title: "Six-plus films and shoots",
    text: "From small independent sets to large professional floors — learning every department by standing inside it, not watching from the outside.",
  },
  {
    year: "16",
    title: "Younger than most of the crew",
    text: "Running a floor at an age when most people are still deciding what to study. The set is the classroom.",
  },
];

export function AboutView({ onNavigate }: { onNavigate: (v: SiteView) => void }) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      {/* header */}
      <motion.div initial="hidden" animate="show" className="text-center">
        <motion.p
          variants={fadeUp}
          custom={0}
          className="text-[11px] font-mono uppercase tracking-[0.32em] text-muted-foreground inline-flex items-center gap-2"
        >
          <Film className="h-3.5 w-3.5 text-primary" />
          About
        </motion.p>
        <motion.h1
          variants={fadeUp}
          custom={1}
          className="font-display text-4xl md:text-6xl font-black mt-4 leading-tight"
        >
          The person behind
          <br />
          RCU Studios
        </motion.h1>
        <motion.p
          variants={fadeUp}
          custom={2}
          className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto"
        >
          Brungi Rahul — assistant director, self-taught, sixteen, already on a
          professional floor.
        </motion.p>
      </motion.div>

      {/* intro — portrait + story */}
      <div className="mt-12 grid md:grid-cols-[280px,1fr] gap-8 md:gap-10 items-start">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: "easeOut" }}
          className="mx-auto w-full max-w-[280px]"
        >
          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-lg">
            <img
              src="/rahul-photo.svg"
              alt="Brungi Rahul, assistant director"
              className="w-full h-auto"
            />
          </div>
          <p className="mt-3 text-center text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">
            Brungi Rahul · AD
          </p>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="space-y-5 text-[15px] md:text-base leading-relaxed text-foreground/85">
        <p>
          I got into filmmaking the same way most people do — watching everything,
          shooting on whatever camera was around, and writing scripts nobody asked for.
          The difference is I never waited for permission to be on a set. At sixteen,
          I&apos;m working as an{" "}
          <span className="text-foreground font-semibold">Assistant Director</span> in
          professional Indian cinema, currently on a large-scale short film backed by a
          ₹25-crore production.
        </p>
        <p>
          The job of an AD is invisible when it&apos;s done well: schedules that hold,
          scenes that get blocked before the light changes, crews that know where to be
          and why. That invisibility is exactly why almost nobody teaches it. Most
          filmmaking content is about directors and lenses. Almost none of it is about
          how a set actually runs day to day.
        </p>
        <p>
          So I started writing it down. Everything I learn on a real floor — blocking,
          call sheets, script breakdowns, surviving your first shoot — goes into{" "}
          <span className="text-foreground font-semibold">Set Notes</span>, free for
          anyone starting exactly where I am. The deeper material lives in{" "}
          <span className="text-foreground font-semibold">The Cutting Room</span>.
        </p>
        </motion.div>
      </div>

      {/* timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
        className="mt-14"
      >
        <h2 className="font-display text-2xl md:text-3xl font-bold text-center">
          The road so far
        </h2>
        <div className="mt-8 space-y-4">
          {TIMELINE.map((t) => (
            <div
              key={t.title}
              className="rounded-xl border border-border bg-card p-6 flex flex-col sm:flex-row gap-4 sm:gap-6"
            >
              <div className="sm:w-32 shrink-0">
                <Badge variant="outline" className="text-[10px] font-mono tracking-[0.2em] uppercase">
                  {t.year}
                </Badge>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold leading-snug">{t.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{t.text}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* what RCU Studios is */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
        className="mt-14 rounded-2xl border border-border bg-card p-7 md:p-9"
      >
        <div className="flex items-center gap-3">
          { }
          <img src="/logo.svg" alt="RCU Studios logo" className="h-12 w-12 rounded-xl" />
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold">What is RCU Studios?</h2>
            <p className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground mt-1">
              Films · Notes · Craft
            </p>
          </div>
        </div>
        <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-foreground/85">
          <p>
            RCU Studios is the umbrella for everything I make: the films I&apos;m
            shooting, the notes I&apos;m writing, and the lessons I wish existed when I
            stepped onto my first floor. One place, no gatekeeping.
          </p>
        </div>
        <div className="mt-6 grid sm:grid-cols-2 gap-3">
          <button
            onClick={() => onNavigate("notes")}
            className="text-left rounded-xl border border-border bg-background/50 p-5 hover:border-primary/40 transition-colors group"
          >
            <NotebookPen className="h-5 w-5 text-primary" />
            <h3 className="mt-3 font-display text-base font-bold">Set Notes — free</h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
              Short, usable lessons from real productions.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
              Start reading
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
          <button
            onClick={() => onNavigate("premium")}
            className="text-left rounded-xl border border-border bg-background/50 p-5 hover:border-primary/40 transition-colors group"
          >
            <Lock className="h-5 w-5 text-primary" />
            <h3 className="mt-3 font-display text-base font-bold">The Cutting Room — members</h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
              Long-form deep-dives, worksheets, real numbers.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
              Take a look
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
        </div>
      </motion.div>

      {/* closing note */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
        className="mt-12 text-center"
      >
        <Clapperboard className="h-7 w-7 mx-auto text-primary" />
        <p className="mt-4 font-display text-2xl font-bold">That&apos;s the story so far.</p>
        <p className="mt-2 text-muted-foreground max-w-md mx-auto text-sm leading-relaxed">
          The film is still shooting, the notes keep coming, and the best scenes are the
          ones nobody has seen yet.
        </p>
        <Button className="mt-6 gap-2" onClick={() => onNavigate("notes")}>
          Read the latest Set Notes
          <ArrowRight className="h-4 w-4" />
        </Button>
      </motion.div>
    </div>
  );
}
