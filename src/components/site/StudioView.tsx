"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Banknote,
  Clapperboard,
  Eye,
  ImagePlus,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Film,
  X,
  XCircle,
} from "lucide-react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { createPost, deletePost, updatePost, uploadPostImage } from "@/lib/posts";
import { fetchAllOrders, setOrderStatus } from "@/lib/orders";
import { formatINR } from "@/lib/payments";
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
import { GoogleMark } from "./GoogleMark";
import { RichText } from "./RichText";
import type { Order, Post } from "./types";

const CATEGORIES = ["Scriptwriting", "Directing", "Production", "On Set Life"];

export function StudioView({
  posts,
  onPublished,
}: {
  posts: Post[];
  onPublished: () => void;
}) {
  // auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      setAuthError("");
    });
    return unsub;
  }, []);

  const signInGoogle = async () => {
    setSigningIn(true);
    setAuthError("");
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code || "";
      setAuthError(
        code.includes("popup")
          ? "Popup closed before finishing. Try again."
          : "Google sign-in failed. Check that Google provider is enabled in the Firebase console."
      );
    }
    setSigningIn(false);
  };

  const signInEmail = async () => {
    if (!email.trim() || !password) {
      setAuthError("Enter both email and password.");
      return;
    }
    setSigningIn(true);
    setAuthError("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setAuthError("Wrong email or password (or the account doesn't exist yet).");
    }
    setSigningIn(false);
  };

  // composer state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Directing");
  const [tier, setTier] = useState("free");
  const [readMinutes, setReadMinutes] = useState("5");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [preview, setPreview] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [formatting, setFormatting] = useState(false);
  const [progress, setProgress] = useState(0);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLElement>(null);

  const [pendingDelete, setPendingDelete] = useState<Post | null>(null);
  const { toast } = useToast();

  const resetComposer = () => {
    setTitle("");
    setExcerpt("");
    setContent("");
    setCategory("Directing");
    setTier("free");
    setReadMinutes("5");
    setEditing(null);
    setPreview(false);
  };

  const startEdit = (p: Post) => {
    setEditing(p);
    setTitle(p.title);
    setExcerpt(p.excerpt);
    setContent(p.content);
    setCategory(p.category);
    setTier(p.tier === "premium" ? "premium" : "free");
    setReadMinutes(String(p.readMinutes || 5));
    setPreview(false);
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    toast({ title: `Editing “${p.title}”. Save when you're done.`, description: "You can also press Cancel to leave it as it is." });
  };

  /** Insert text at the cursor position of the content textarea. */
  const insertIntoContent = (text: string) => {
    const el = contentRef.current;
    if (!el) {
      setContent((c) => c + text);
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const next = content.slice(0, start) + text + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + text.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "That file isn't an image.", variant: "destructive" });
      return;
    }
    setUploadingPhoto(true);
    try {
      const url = await uploadPostImage(file);
      // Descriptive alt text from the filename: good for SEO and readers.
      const alt =
        file.name
          .replace(/\.[a-z0-9]+$/i, "")
          .replace(/[-_]+/g, " ")
          .trim()
          .slice(0, 80) || "Photo from the set";
      insertIntoContent(`\n\n![${alt}](${url})\n\n`);
      toast({ title: "Photo added to the note.", description: "It shows up wherever your cursor was. Drag the line to move it." });
    } catch (err) {
      console.error(err);
      const msg = (err as Error)?.message || "";
      toast({
        title: "Upload failed",
        description: msg.includes("NEXT_PUBLIC_IMGBB_KEY")
          ? msg
          : "Check your connection and try again, or paste an image URL directly into the note as ![photo](url).",
        variant: "destructive",
      });
    }
    setUploadingPhoto(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  /* The formatter is only allowed to dress the text up, never rewrite it.
     The guard compares WORD SEQUENCES, and words only: every character
     that is not a letter or a digit is dropped on both sides first. That
     includes markdown dressing, straight AND curly quotes, apostrophes,
     dashes, ellipses and all punctuation — so the cosmetic punctuation
     swaps language models love ("don't" -> "don’t", "wait - " -> "wait—")
     can never trigger a false revert, while one added, deleted, changed
     or reordered word still does. List numbering ("1." / "1)") and bullet
     markers are stripped per line so dressing the formatter inserts does
     not count as words. Heading lines are exempt on both sides (the
     formatter may add section titles), and an original line that the
     model promoted word-for-word into a heading is exempt too. */
  const isHeadingLine = (line: string) => /^\s*#{1,6}\s/.test(line);

  const wordify = (s: string) =>
    s
      .replace(/^\s*\d+[.)]\s+/, "")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.toLowerCase())
      .join(" ");

  const wordsOnly = (s: string, headingSeqs: Set<string>) =>
    s
      .split("\n")
      .filter((line) => !isHeadingLine(line))
      .filter((line) => !headingSeqs.has(wordify(line)))
      .map(wordify)
      .filter(Boolean)
      .join(" ");

  /* Models love writing every numbered item as "1." — renumber each
     consecutive numbered run 1., 2., 3. so the list reads properly in the
     raw text too (the renderer would fix the display, but the source
     should be clean). Only the number tokens change, never a word, so
     this runs after the word-guard has approved the text. A blank line
     does not break a run (the renderer keeps such lists together too);
     any other non-numbered line starts a new run at 1. */
  const renumberLists = (t: string) => {
    let n = 0;
    return t
      .split("\n")
      .map((line) => {
        const m = line.match(/^(\s*)(\d+)([.)])(\s+)/);
        if (!m) {
          if (line.trim() !== "") n = 0;
          return line;
        }
        n += 1;
        return `${m[1]}${n}${m[3]}${m[4]}${line.slice(m[0].length)}`;
      })
      .join("\n");
  };

  const handleFormat = async () => {
    if (!content.trim() || formatting) return;
    setFormatting(true);
    // Single request, so the bar is estimated: it creeps toward 92% and
    // completes the moment the response lands.
    setProgress(6);
    const timer = setInterval(() => {
      setProgress((p) => (p < 92 ? p + Math.max(1, (92 - p) * 0.09) : p));
    }, 180);
    try {
      const res = await fetch("/api/format", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
      });
      const data = await res.json().catch(() => ({}));
      const formatted: string | undefined = data.formatted;
      if (!res.ok || !formatted) {
        toast({
          title: "Couldn't format",
          description: data.error || "Try again in a moment.",
          variant: "destructive",
        });
        return;
      }
      /* Heading word sequences on the formatted side are allowed additions,
         and they also exempt matching original lines (promoted headings). */
      const headingSeqs = new Set(
        formatted.split("\n").filter(isHeadingLine).map(wordify)
      );
      if (wordsOnly(content, headingSeqs) !== wordsOnly(formatted, headingSeqs)) {
        toast({
          title: "The AI tried to change your words. Reverted.",
          description:
            "Formatting may only add markdown dressing: bold, italics, quotes, headings and list markers. Not a single word may move. Your text is exactly as it was.",
          variant: "destructive",
        });
        return;
      }
      setContent(renumberLists(formatted));
      toast({
        title: "Formatted.",
        description: "Same words, better dressing. Check the Preview tab.",
      });
    } catch {
      toast({
        title: "Couldn't reach the formatter.",
        description: "Check your connection and try again.",
        variant: "destructive",
      });
    } finally {
      clearInterval(timer);
      setProgress(100);
      setFormatting(false);
      setTimeout(() => setProgress(0), 700);
    }
  };

  // ——— payments tab ———
  const [tab, setTab] = useState<"notes" | "payments">("notes");
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const loadOrders = async () => {
    setOrdersLoading(true);
    try {
      setOrders(await fetchAllOrders());
    } catch (err) {
      console.error(err);
      const code = (err as { code?: string })?.code || "unknown";
      toast({
        title: "Couldn't load orders",
        description:
          code === "permission-denied"
            ? "Firestore rules denied the read. Publish the orders rules from PAYMENTS_SETUP.md and make sure your Studio email is the one whitelisted in them."
            : `Firestore error: ${code}. Check the orders rules in the Firebase console.`,
        variant: "destructive",
      });
    }
    setOrdersLoading(false);
  };

  // initial fetch when the payments tab opens (loading flag set by the tab click)
  useEffect(() => {
    if (!user || tab !== "payments") return;
    let alive = true;
    fetchAllOrders()
      .then((o) => {
        if (alive) setOrders(o);
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        if (alive) setOrdersLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [user, tab]);

  const decide = async (o: Order, status: "verified" | "rejected") => {
    try {
      await setOrderStatus(o.id, status);
      setOrders((prev) =>
        prev.map((x) => (x.id === o.id ? { ...x, status } : x))
      );
      toast({
        title:
          status === "verified"
            ? "Membership verified"
            : "Order rejected",
        description:
          status === "verified"
            ? `${o.email} now has full Cutting Room access.`
            : `${o.email}'s request was rejected. They can resubmit.`,
      });
    } catch (err) {
      console.error(err);
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const save = async () => {
    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      toast({ title: "Title, excerpt and content are all required.", variant: "destructive" });
      return;
    }
    const input = {
      title: title.trim(),
      category,
      tier: tier === "premium" ? ("premium" as const) : ("free" as const),
      readMinutes: Number(readMinutes) || 5,
      excerpt: excerpt.trim(),
      content,
    };
    setPublishing(true);
    try {
      if (editing) {
        await updatePost(editing.id, input);
        toast({
          title: "Changes saved.",
          description: `“${input.title}” is updated on the site.`,
        });
      } else {
        await createPost(input);
        toast({
          title: "That's a wrap. Note published.",
          description: `“${input.title}” is live on the site.`,
        });
      }
      resetComposer();
      onPublished();
    } catch (err) {
      console.error(err);
      toast({
        title: "Save failed",
        description: "Firestore refused the write. Check security rules in the Firebase console.",
        variant: "destructive",
      });
    }
    setPublishing(false);
  };

  const remove = async (p: Post) => {
    try {
      await deletePost(p.id);
      onPublished();
      toast({ title: "Note removed from the site." });
    } catch (err) {
      console.error(err);
      toast({ title: "Delete failed", variant: "destructive" });
    }
    setPendingDelete(null);
  };

  /* ——— studio gate: Google or email/password sign-in, then the composer ——— */
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="text-[11px] font-mono tracking-[0.3em] text-muted-foreground flex items-center gap-2">
            <span className="rec-dot h-2 w-2 rounded-full bg-red-500" />
            Private · signed-in only
          </p>
          <h1 className="font-display-lg text-4xl md:text-6xl mt-2">The Studio</h1>
          <p className="mt-2 text-muted-foreground">
            Sign in with Google, write a note, publish it. It appears on the site immediately.
          </p>
        </div>
        {user && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold">{user.displayName || "Signed in"}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
            {user.photoURL && (
              <img src={user.photoURL} alt="" className="h-9 w-9 rounded-full border border-border" />
            )}
            <Button variant="outline" size="sm" onClick={() => signOut(auth)} className="gap-1.5">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </Button>
          </div>
        )}
      </motion.div>

      {/* ——— gate ——— */}
      {!authReady ? (
        <div className="mt-16 flex justify-center text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : !user ? (
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="mt-10 max-w-md mx-auto rounded-xl border border-border bg-card shadow-sm p-7 md:p-9"
        >
          <Clapperboard className="h-8 w-8 text-primary" />
          <h2 className="mt-4 font-display text-2xl">Studio access</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            This is the private backlot. Sign in with your Google account or the
            studio email/password to publish notes.
          </p>

          <Button size="lg" className="mt-6 w-full gap-2" onClick={signInGoogle} disabled={signingIn}>
            {signingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleMark />}
            Continue with Google
          </Button>

          <div className="my-6 flex items-center gap-3 text-[10px] font-mono tracking-[0.3em] text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or email <span className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="st-email">Email</Label>
              <Input
                id="st-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@studio.com"
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="st-pass">Password</Label>
              <Input
                id="st-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <Button variant="outline" className="w-full gap-2" onClick={signInEmail} disabled={signingIn}>
              <Mail className="h-4 w-4" /> Sign in with email
            </Button>
          </div>

          {authError && (
            <p className="mt-4 text-sm text-destructive leading-relaxed">{authError}</p>
          )}
        </motion.section>
      ) : (
      <>
      {/* ——— owner tabs ——— */}
      <div className="mt-8 flex gap-2 border-b border-border">
        {([
          { id: "notes", label: "Publish notes", icon: Film },
          { id: "payments", label: "Payments", icon: Banknote },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setTab(t.id);
              if (t.id === "payments") setOrdersLoading(true);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors ${
              tab === t.id
                ? "text-foreground border-primary"
                : "text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
            {t.id === "payments" &&
              orders.filter((o) => o.status === "pending").length > 0 && (
                <Badge className="h-5 px-1.5 text-[10px] bg-primary text-primary-foreground">
                  {orders.filter((o) => o.status === "pending").length}
                </Badge>
              )}
          </button>
        ))}
      </div>

      {tab === "payments" ? (
        /* ——— payments approval panel ——— */
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="mt-6 rounded-xl border border-border bg-card shadow-sm p-6 md:p-8"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl flex items-center gap-2">
                <Banknote className="h-5 w-5 text-primary" /> Orders
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Match each UTR against your UPI app, then verify or reject. Verified
                buyers get instant access.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={loadOrders} disabled={ordersLoading}>
              {ordersLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
            </Button>
          </div>

          <div className="mt-6 space-y-3">
            {orders.map((o) => (
              <div
                key={o.id}
                className="rounded-lg border border-border/80 bg-background/60 px-4 py-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {o.name || "—"} <span className="text-muted-foreground font-normal">· {o.email}</span>
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono tracking-wider text-muted-foreground">
                      <span>UTR {o.utr || "—"}</span>
                      <span>· {formatINR(o.amount)}</span>
                      <span>
                        · {new Date(o.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {o.status === "pending" && (
                      <>
                        <Badge variant="outline" className="text-[10px] tracking-widest border-amber-500/50 text-amber-600">
                          PENDING
                        </Badge>
                        <Button size="sm" className="gap-1.5" onClick={() => decide(o, "verified")}>
                          <BadgeCheck className="h-3.5 w-3.5" /> Verify
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-destructive hover:text-destructive"
                          onClick={() => decide(o, "rejected")}
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </Button>
                      </>
                    )}
                    {o.status === "verified" && (
                      <Badge variant="outline" className="text-[10px] tracking-widest border-emerald-500/50 text-emerald-600">
                        VERIFIED
                      </Badge>
                    )}
                    {o.status === "rejected" && (
                      <Badge variant="outline" className="text-[10px] tracking-widest border-destructive/50 text-destructive">
                        REJECTED
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {orders.length === 0 && !ordersLoading && (
              <p className="text-sm text-muted-foreground">
                No orders yet. They appear here the moment someone submits a UTR on the
                checkout page.
              </p>
            )}
          </div>
        </motion.section>
      ) : (
      <div className="mt-6 grid lg:grid-cols-[1fr_380px] gap-8 items-start">
        {/* composer */}
        <motion.section
          ref={composerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className={`rounded-xl border bg-card shadow-sm p-6 md:p-8 ${
            editing ? "border-primary/60" : "border-border"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl flex items-center gap-2">
              {editing ? <Pencil className="h-5 w-5 text-primary" /> : <Plus className="h-5 w-5 text-primary" />}
              {editing ? "Editing note" : "New note"}
            </h2>
            {editing && (
              <Button variant="outline" size="sm" className="gap-1.5" onClick={resetComposer}>
                <X className="h-3.5 w-3.5" /> Cancel edit
              </Button>
            )}
          </div>
          {editing && (
            <p className="mt-2 text-xs text-muted-foreground">
              Working on “{editing.title}”. Saving replaces the live version right away.
            </p>
          )}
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
              <Label htmlFor="st-excerpt">Excerpt (shown on cards)</Label>
              <Textarea
                id="st-excerpt"
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="One or two sentences that make people want to read."
              />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="st-content">Content</Label>
                <div className="flex items-center gap-1">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handlePhoto(e.target.files?.[0])}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1.5 text-xs"
                    onClick={handleFormat}
                    disabled={formatting || uploadingPhoto || !content.trim()}
                    title="AI formatting: same words, markdown dressing"
                  >
                    {formatting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {formatting ? "Formatting…" : "Format with AI"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1.5 text-xs"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploadingPhoto}
                  >
                    {uploadingPhoto ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5" />
                    )}
                    {uploadingPhoto ? "Uploading…" : "Add photo"}
                  </Button>
                  <div className="flex rounded-full border border-border p-0.5 ml-1">
                    <button
                      type="button"
                      onClick={() => setPreview(false)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                        !preview ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreview(true)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                        preview ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Eye className="h-3 w-3" /> Preview
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Uses ## headings, <span className="font-mono">**bold**</span>, <span className="font-mono">*italics*</span>, <span className="font-mono">&gt; quotes</span>, <span className="font-mono">- lists</span>. Photos go in with the Add photo button (or <span className="font-mono">![photo](url)</span> on its own line). Format with AI adds the dressing without touching a single word of your text.
              </p>
              {formatting && (
                <div
                  className="rounded-lg border border-border bg-secondary/60 px-4 py-3"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress)}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      Adding markdown dressing…
                    </span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {Math.round(progress)}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-background">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-200 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
              {preview ? (
                <div className="rounded-xl border border-border bg-background/60 p-5 md:p-7 nice-scroll max-h-[640px] overflow-y-auto">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="text-[10px] tracking-widest">
                      {category}
                    </Badge>
                    <Badge className="text-[10px] tracking-widest bg-primary text-primary-foreground">
                      {tier === "premium" ? "CUTTING ROOM" : "SET NOTES"}
                    </Badge>
                  </div>
                  <h3 className="mt-4 font-display text-2xl md:text-3xl leading-tight">
                    {title.trim() || "Untitled note"}
                  </h3>
                  <p className="mt-2.5 text-muted-foreground leading-relaxed">
                    {excerpt.trim() || "The excerpt will appear here."}
                  </p>
                  <div className="mt-4 pt-4 border-t border-border text-xs text-muted-foreground font-mono tracking-wider">
                    By Rahul · {Number(readMinutes) || 5} min read · live preview
                  </div>
                  <div className="mt-4 text-[15px]">
                    <RichText content={content} />
                  </div>
                </div>
              ) : (
                <Textarea
                  ref={contentRef}
                  id="st-content"
                  rows={12}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={"Write the lesson here.\n\n## A heading\n\nSome text with **emphasis**.\n\n- a bullet\n- another bullet"}
                  className="font-mono text-sm nice-scroll"
                />
              )}
            </div>
            <div className="flex gap-3">
              <Button size="lg" className="flex-1 gap-2" onClick={save} disabled={publishing}>
                {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? <Pencil className="h-4 w-4" /> : <Clapperboard className="h-4 w-4" />}
                {publishing
                  ? editing ? "Saving…" : "Publishing…"
                  : editing
                    ? "Save changes"
                    : tier === "premium" ? "Publish to The Cutting Room" : "Publish to Set Notes"}
              </Button>
              {editing && (
                <Button size="lg" variant="outline" onClick={resetComposer} disabled={publishing}>
                  Discard
                </Button>
              )}
            </div>
          </div>
        </motion.section>

        {/* published list */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2 }}
          className="rounded-xl border border-border bg-card shadow-sm p-6 md:p-7"
        >
          <h2 className="font-display text-xl flex items-center gap-2">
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
                    <span className="text-[10px] text-muted-foreground font-mono tracking-wider">
                      {p.category}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                    onClick={() => startEdit(p)}
                    aria-label={`Edit ${p.title}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => setPendingDelete(p)}
                    aria-label={`Delete ${p.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {posts.length === 0 && (
              <p className="text-sm text-muted-foreground">Nothing published yet.</p>
            )}
          </div>
        </motion.section>
      </div>
      )}
      </>
      )}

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
