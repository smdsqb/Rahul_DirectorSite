"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Lock, Unlock, Scissors, Mail, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { AdSlot } from "./AdSlot";
import type { Post } from "./types";

const PERKS = [
  "Long-form craft lessons (10–15 min reads)",
  "Worksheets: beat maps, shot-list templates, prep ledgers",
  "Real production breakdowns with real numbers",
  "New deep-dives after every major shoot",
];

export function PremiumView({ premiumPosts }: { premiumPosts: Post[] }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const join = () => {
    if (!email.includes("@")) {
      toast({ title: "That email doesn't look right", variant: "destructive" });
      return;
    }
    setOpen(false);
    setEmail("");
    toast({
      title: "You're on the list",
      description: "You'll be the first to know when memberships open.",
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center"
      >
        <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-muted-foreground inline-flex items-center gap-2">
          <Scissors className="h-3.5 w-3.5 text-primary" />
          Members-only craft classes
        </p>
        <h1 className="font-display text-4xl md:text-6xl font-black mt-3">
          The Cutting Room
        </h1>
        <p className="mt-4 text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Set Notes are the trailer. The Cutting Room is the film — deep-dive lessons,
          templates and the real decision-making behind productions, for filmmakers ready to
          go further.
        </p>
      </motion.div>

      <AdSlot label="Advertisement" className="mt-10" />

      <div className="mt-12 grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        {/* lessons */}
        <div>
          <h2 className="font-display text-2xl font-bold mb-5">Inside right now</h2>
          <div className="space-y-4">
            {premiumPosts.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: Math.min(i * 0.08, 0.4) }}
                whileHover={{ y: -4 }}
                className="relative rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-lg transition-shadow overflow-hidden"
              >
                <div className="flex items-center justify-between gap-3">
                  <Badge variant="outline" className="text-[10px] tracking-widest">
                    {p.category}
                  </Badge>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-primary">
                    <Lock className="h-3 w-3" /> Locked
                  </span>
                </div>
                <h3 className="mt-3.5 font-display text-xl font-bold leading-snug">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed select-none blur-[3px]">
                  {p.excerpt} The first rule of pacing is the one nobody teaches…
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{p.readMinutes} min read</span>
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setOpen(true)}>
                    <Unlock className="h-3.5 w-3.5" />
                    Unlock with membership
                  </Button>
                </div>
              </motion.div>
            ))}
            {premiumPosts.length === 0 && (
              <p className="text-muted-foreground text-sm">
                The first deep-dives are being cut as we speak. Join the list to know when they land.
              </p>
            )}
          </div>
        </div>

        {/* membership card */}
        <motion.aside
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="rounded-3xl bg-ink text-paper p-7 shadow-2xl lg:sticky lg:top-24"
        >
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.3em] text-amber-400">
            <Sparkles className="h-3.5 w-3.5" /> Membership
          </div>
          <p className="mt-4 font-display text-5xl font-black">
            ₹499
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
          <Button className="w-full mt-7 gap-2" onClick={() => setOpen(true)}>
            <Mail className="h-4 w-4" />
            Join the opening list
          </Button>
          <p className="mt-3 text-[11px] text-paper/50 text-center">
            Memberships open soon — the door is being built.
          </p>
        </motion.aside>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">The door is being built</DialogTitle>
            <DialogDescription>
              Payments are being wired into The Cutting Room right now. Leave your email and
              you&apos;ll be first through the door when memberships open — founding members
              get a price lock.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 mt-2">
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email address"
              onKeyDown={(e) => e.key === "Enter" && join()}
            />
            <Button onClick={join}>Notify me</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
