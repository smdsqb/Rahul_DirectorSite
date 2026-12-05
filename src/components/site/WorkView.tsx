"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Clapperboard,
  Download,
  FileText,
  Landmark,
  Lock,
  ScrollText,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdSlot } from "./AdSlot";
import type { SiteView } from "./types";

const SCRIPT = {
  title: "KAHAN GAYE VOH LOG",
  englishTitle: "Where Did They Go?",
  author: "Brungi Rahul",
  format: "Feature screenplay · Drama",
  language: "English",
  file: "/scripts/kahan-gaye-voh-log.pdf",
  logline:
    "A brilliant scholar from a broken village conquers India's top university campus, only to give up a lifetime of luxury to return home and wage a peaceful war against a ruthless political mafia.",
  characters: [
    {
      name: "CHANDRU (24)",
      desc: "Lean, cotton shirts, rubber slippers, a canvas bag bursting with books. Calm demeanor, eyes like burning coal. He doesn't raise his voice; his vocabulary does the heavy lifting.",
    },
    {
      name: "PROF. ANAND (50s)",
      desc: "Chandru's mentor. An intellectual giant who sees Chandru as India's next great academic mind — deeply caring, pragmatic about survival.",
    },
    {
      name: "SHRIKANT RAI (50s)",
      desc: "The local feudal lord and politician. Not a loud movie villain — a quiet, smiling sociopath who controls the economy, police and administration of Siwan.",
    },
    {
      name: "DEVI (23)",
      desc: "Chandru's fiercest ally on campus. Sharp, fiery, a brilliant political strategist who understands institutional power perfectly.",
    },
  ],
  acts: [
    "ACT I — The Intellectual Arena",
    "ACT II — The Crossroad of Destiny",
    "ACT III — The Grassroots War",
    "ACT IV — The Unstoppable Wave & Climax",
    "EPILOGUE",
  ],
  excerpt: [
    "EXT. SIWAN, BIHAR - DAY (FLASHBACK - TEN YEARS AGO)",
    "",
    "A blinding sun beats down on a small, lush green patch of farm. A",
    "young, teenage CHANDRU stands frozen by a well.",
    "",
    "A fleet of white SUVs cuts through the dust trail. Heavily armed",
    "henchmen, wearing crisp white dhotis, step down. At the center is",
    "SHRIKANT RAI (40s), smiling mildly, holding an official-looking",
    "document.",
    "",
    "Chandru's father falls to his knees, weeping, clutching Shrikant's",
    "feet. A henchman kicks him aside brutally.",
    "",
    "Young Chandru looks at a rusted sickle lying near the grass. His hands",
    "tremble. He reaches down -- but instead of the sickle, his hand clamps",
    "onto a heavy, mud-stained mathematics textbook.",
  ],
};

export function WorkView({ onNavigate }: { onNavigate: (v: SiteView) => void }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      {/* header */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="border-b-2 border-foreground pb-8"
      >
        <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
          <ScrollText className="h-3.5 w-3.5 text-primary" />
          Written work · Screenplays
        </p>
        <h1 className="font-display-lg text-5xl md:text-7xl uppercase mt-4">
          Work
        </h1>
        <p className="mt-4 text-muted-foreground max-w-2xl leading-relaxed">
          Every film starts on the page. Here is the writing behind the work —
          published openly, downloadable, no gatekeeping. More projects in
          development below.
        </p>
      </motion.div>

      <AdSlot label="Advertisement" className="mt-10" />

      {/* featured screenplay */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="mt-12 grid lg:grid-cols-[1fr_400px] gap-10"
      >
        {/* left: title, logline, characters */}
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-primary">
            Featured screenplay
          </p>
          <h2 className="font-display-lg text-4xl md:text-6xl uppercase mt-3">
            {SCRIPT.title}
          </h2>
          <p className="mt-2 font-mono text-sm text-muted-foreground uppercase tracking-[0.2em]">
            ({SCRIPT.englishTitle})
          </p>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-primary" /> {SCRIPT.format}
            </span>
            <span>{SCRIPT.language}</span>
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-primary" /> 4 principal roles
            </span>
          </div>

          <blockquote className="mt-8 border-l-4 border-primary pl-5 py-1">
            <p className="text-lg md:text-xl leading-relaxed font-medium">
              &ldquo;{SCRIPT.logline}&rdquo;
            </p>
            <cite className="mt-3 block text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground not-italic">
              — Logline · written by {SCRIPT.author}
            </cite>
          </blockquote>

          {/* characters */}
          <h3 className="mt-12 font-display text-2xl uppercase">
            Principal characters
          </h3>
          <div className="mt-5 divide-y divide-border border-y border-border">
            {SCRIPT.characters.map((c) => (
              <div key={c.name} className="py-5">
                <p className="font-mono text-sm font-semibold uppercase tracking-[0.15em]">
                  {c.name}
                </p>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {c.desc}
                </p>
              </div>
            ))}
          </div>

          {/* acts */}
          <h3 className="mt-12 font-display text-2xl uppercase">Structure</h3>
          <ol className="mt-5 space-y-2.5">
            {SCRIPT.acts.map((a) => (
              <li key={a} className="flex items-center gap-3 text-sm">
                <span className="h-px w-6 bg-primary shrink-0" />
                <span className="font-mono uppercase tracking-[0.15em]">{a}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* right: download card + excerpt */}
        <div className="space-y-8 lg:sticky lg:top-24 h-fit">
          <div className="rounded-lg bg-ink text-paper p-7 shadow-xl">
            <div className="clapper-stripes h-6 rounded-sm border-b-2 border-black/60" />
            <p className="mt-5 text-[10px] font-mono uppercase tracking-[0.3em] text-paper/50">
              Read the script
            </p>
            <h3 className="mt-2 font-display text-2xl uppercase leading-tight">
              {SCRIPT.title}
            </h3>
            <p className="mt-3 text-sm text-paper/70 leading-relaxed">
              The full screenplay, free. If it teaches you something or moves
              you, pass it to someone building the same way.
            </p>
            <a href={SCRIPT.file} download>
              <Button size="lg" className="w-full mt-6 gap-2">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </a>
            <p className="mt-3 text-[11px] text-paper/50 text-left">
              PDF · free download · © {new Date().getFullYear()} Brungi Rahul ·
              for reading, development &amp; collaboration inquiries
            </p>
          </div>

          {/* screenplay excerpt, courier-style */}
          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="border-b border-border px-5 py-3 flex items-center gap-2">
              <Clapperboard className="h-3.5 w-3.5 text-primary" />
              <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
                Opening scene — excerpt
              </span>
            </div>
            <pre className="px-5 py-4 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap text-foreground/85">
{SCRIPT.excerpt.join("\n")}
            </pre>
          </div>
        </div>
      </motion.section>

      {/* in development */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="mt-16 border-t-2 border-foreground pt-10"
      >
        <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
          <Landmark className="h-3.5 w-3.5 text-primary" />
          On the floor right now
        </p>
        <div className="mt-6 grid md:grid-cols-2 gap-5">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-xl uppercase">Untitled Short Film</h3>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-primary">
                <span className="rec-dot h-2 w-2 rounded-full bg-primary" /> In production
              </span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              A large-scale short film backed by a ₹25-crore production. Rahul
              serves on the floor as Assistant Director — schedules, blocking
              and the daily chaos of a real set. Title sealed until release.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              <Lock className="h-3 w-3" /> Details under NDA
            </span>
          </div>
          <div className="rounded-lg border border-dashed border-border bg-secondary/40 p-6 flex flex-col justify-center">
            <h3 className="font-display text-xl uppercase text-muted-foreground">
              Next project
            </h3>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              In development. The page gets written before the camera rolls —
              check back, or follow the Set Notes to watch it happen in real time.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4 w-fit gap-1.5"
              onClick={() => onNavigate("notes")}
            >
              Follow the Set Notes <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
