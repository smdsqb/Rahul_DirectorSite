"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Lock,
  LogOut,
  Clapperboard,
  Plus,
  Trash2,
  Film,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { AdSlot } from "./AdSlot";
import type { Post } from "./types";

const CATEGORIES = ["Scriptwriting", "Directing", "Production", "On Set Life"];

export function StudioView({
  posts,
  onPublished,
}: {
  posts: Post[];
  onPublished: () => void;
}) {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  // composer state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Directing");
  const [tier, setTier] = useState("free");
  const [readMinutes, setReadMinutes] = useState("5");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [publishing, setPublishing] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<Post | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/studio/auth")
      .then((r) => r.json())
      .then((d) => setAuthed(!!d.authed))
      .catch(() => setAuthed(false));
  }, []);

  const signIn = async () => {
    setSigningIn(true);
    const res = await fetch("/api/studio/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setSigningIn(false);
    if (res.ok) {
      setAuthed(true);
      setPassword("");
      toast({ title: "Rolling. Welcome back, Rahul." });
    } else {
      toast({ title: "Wrong password", variant: "destructive" });
    }
  };

  const signOut = async () => {
    await fetch("/api/studio/auth", { method: "DELETE" });
    setAuthed(false);
  };

  const publish = async () => {
    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      toast({ title: "Title, excerpt and content are all required.", variant: "destructive" });
      return;
    }
    setPublishing(true);
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        category,
        tier,
        readMinutes: Number(readMinutes) || 5,
        excerpt,
        content,
      }),
    });
    setPublishing(false);
    if (res.ok) {
      setTitle("");
      setExcerpt("");
      setContent("");
      setReadMinutes("5");
      onPublished();
      toast({
        title: "That's a wrap — note published.",
        description: `"${title}" is live on the site.`,
      });
    } else {
      toast({ title: "Publish failed", description: "Try again in a moment.", variant: "destructive" });
    }
  };

  const remove = async (p: Post) => {
    const res = await fetch(`/api/posts/${p.id}`, { method: "DELETE" });
    setPendingDelete(null);
    if (res.ok) {
      onPublished();
      toast({ title: "Note removed from the site." });
    } else {
      toast({ title: "Delete failed", variant: "destructive" });
    }
  };

  /* ——— loading ——— */
  if (authed === null) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-24 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  /* ——— gate ——— */
  if (!authed) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 md:py-28 flex justify-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm rounded-3xl border border-border bg-card shadow-xl p-8 text-center"
        >
          <div className="mx-auto h-14 w-14 rounded-2xl bg-accent flex items-center justify-center">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold">The Studio</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Rahul&apos;s private posting room. Others can&apos;t get in — that&apos;s the point.
          </p>
          <div className="mt-6 space-y-3">
            <Input
              type="password"
              placeholder="Studio password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && signIn()}
              aria-label="Studio password"
            />
            <Button className="w-full gap-2" onClick={signIn} disabled={signingIn}>
              {signingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clapperboard className="h-4 w-4" />}
              Open the studio
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ——— signed in ——— */
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
            <span className="rec-dot h-2 w-2 rounded-full bg-red-500" />
            Private · Rahul only
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-black mt-2">The Studio</h1>
          <p className="mt-2 text-muted-foreground">
            Write a note, set its tier, publish it. It appears on the site immediately.
          </p>
        </div>
        <Button variant="outline" onClick={signOut} className="gap-2">
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </motion.div>

      <div className="mt-10 grid lg:grid-cols-[1fr_380px] gap-8 items-start">
        {/* composer */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="rounded-3xl border border-border bg-card shadow-sm p-6 md:p-8"
        >
          <h2 className="font-display text-2xl font-bold flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" /> New note
          </h2>
          <div className="mt-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="st-title">Title</Label>
              <Input
                id="st-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Blocking a Scene With Three Cameras"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger aria-label="Category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tier</Label>
                <Select value={tier} onValueChange={setTier}>
                  <SelectTrigger aria-label="Tier">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Set Notes (free)</SelectItem>
                    <SelectItem value="premium">Cutting Room (paid)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="st-read">Read time (min)</Label>
                <Input
                  id="st-read"
                  type="number"
                  min={1}
                  max={120}
                  value={readMinutes}
                  onChange={(e) => setReadMinutes(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="st-excerpt">Excerpt — shown on cards</Label>
              <Textarea
                id="st-excerpt"
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="One or two sentences that make people want to read."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="st-content">
                Content — use ## for headings, **bold**, - lists
              </Label>
              <Textarea
                id="st-content"
                rows={12}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={"Write the lesson here.\n\n## A heading\n\nSome text with **emphasis**.\n\n- a bullet\n- another bullet"}
                className="font-mono text-sm nice-scroll"
              />
            </div>
            <Button size="lg" className="w-full gap-2" onClick={publish} disabled={publishing}>
              {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clapperboard className="h-4 w-4" />}
              {publishing ? "Publishing…" : tier === "premium" ? "Publish to The Cutting Room" : "Publish to Set Notes"}
            </Button>
          </div>
        </motion.section>

        {/* published list */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2 }}
          className="rounded-3xl border border-border bg-card shadow-sm p-6 md:p-7"
        >
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Film className="h-5 w-5 text-primary" /> Published ({posts.length})
          </h2>
          <div className="mt-5 space-y-3 max-h-[520px] overflow-y-auto nice-scroll pr-1">
            {posts.map((p) => (
              <div
                key={p.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-border/70 bg-background/60 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold leading-snug truncate">{p.title}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant="outline"
                      className={`text-[9px] tracking-widest ${
                        p.tier === "premium" ? "border-primary/50 text-primary" : ""
                      }`}
                    >
                      {p.tier === "premium" ? "CUTTING ROOM" : "SET NOTES"}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                      {p.category}
                    </span>
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => setPendingDelete(p)}
                  aria-label={`Delete ${p.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {posts.length === 0 && (
              <p className="text-sm text-muted-foreground">Nothing published yet.</p>
            )}
          </div>
        </motion.section>
      </div>

      <AdSlot label="Advertisement" className="mt-10" />

      <AlertDialog open={!!pendingDelete} onOpenChange={(o) => !o && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Cut this note?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{pendingDelete?.title}&rdquo; will be removed from the site immediately.
              This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => pendingDelete && remove(pendingDelete)}
            >
              Delete note
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
