"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Banknote,
  Clapperboard,
  Plus,
  Trash2,
  Film,
  Loader2,
  LogOut,
  Mail,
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
import { createPost, deletePost } from "@/lib/posts";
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

  const [pendingDelete, setPendingDelete] = useState<Post | null>(null);
  const { toast } = useToast();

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

  const publish = async () => {
    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      toast({ title: "Title, excerpt and content are all required.", variant: "destructive" });
      return;
    }
    setPublishing(true);
    try {
      await createPost({
        title,
        category,
        tier: tier === "premium" ? "premium" : "free",
        readMinutes: Number(readMinutes) || 5,
        excerpt,
        content,
      });
      setTitle("");
      setExcerpt("");
      setContent("");
      setReadMinutes("5");
      onPublished();
      toast({
        title: "That's a wrap — note published.",
        description: `"${title}" is live on the site.`,
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "Publish failed",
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
          <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
            <span className="rec-dot h-2 w-2 rounded-full bg-red-500" />
            Private · signed-in only
          </p>
          <h1 className="font-display-lg text-4xl md:text-6xl uppercase mt-2">The Studio</h1>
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
          <h2 className="mt-4 font-display text-2xl font-bold">Studio access</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            This is the private backlot. Sign in with your Google account — or the studio
            email/password — to publish notes.
          </p>

          <Button size="lg" className="mt-6 w-full gap-2" onClick={signInGoogle} disabled={signingIn}>
            {signingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleMark />}
            Continue with Google
          </Button>

          <div className="my-6 flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">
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
              <h2 className="font-display text-2xl font-bold flex items-center gap-2">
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
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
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
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="rounded-xl border border-border bg-card shadow-sm p-6 md:p-8"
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
          className="rounded-xl border border-border bg-card shadow-sm p-6 md:p-7"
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
