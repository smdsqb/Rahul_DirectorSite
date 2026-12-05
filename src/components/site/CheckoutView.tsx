"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  BadgeCheck,
  CheckCircle2,
  Copy,
  Hourglass,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import type { User } from "firebase/auth";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { createPendingOrder } from "@/lib/orders";
import { buildUpiLink, formatINR, isVpaConfigured, PAYMENT } from "@/lib/payments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { GoogleMark } from "./GoogleMark";
import type { SiteView } from "./types";

type Step = "pay" | "submitted";

export function CheckoutView({
  user,
  isMember,
  onNavigate,
}: {
  user: User | null;
  isMember: boolean;
  onNavigate: (v: SiteView) => void;
}) {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("pay");
  const [reference] = useState(
    () => `RCU-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
  );
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [name, setName] = useState("");
  const [utr, setUtr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  // pre-fill name from the Google profile without an effect; link is derived
  const buyerName = name.trim() || user?.displayName || "";
  const upiLink = useMemo(() => buildUpiLink(reference), [reference]);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(upiLink, {
      width: 360,
      margin: 1,
      color: { dark: "#1c1a17", light: "#faf8f4" },
    })
      .then((url) => {
        if (alive) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [upiLink]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(upiLink);
      toast({ title: "UPI link copied." });
    } catch {
      toast({ title: "Couldn't copy — long-press the link instead." });
    }
  };

  const pay = () => {
    window.location.href = upiLink;
  };

  const submitUtr = async () => {
    if (!user) return;
    if (!buyerName.trim()) {
      toast({ title: "Enter the name on your UPI app.", variant: "destructive" });
      return;
    }
    if (!/^\d{12}$/.test(utr.trim())) {
      toast({
        title: "UTR must be 12 digits",
        description: "Find it in your UPI app under the payment's details.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      await createPendingOrder({
        uid: user.uid,
        email: user.email || "",
        name: buyerName.trim(),
        utr: utr.trim(),
        amount: PAYMENT.amount,
      });
      setStep("submitted");
    } catch (err) {
      console.error(err);
      toast({
        title: "Could not save the order",
        description: "Check your connection and try again.",
        variant: "destructive",
      });
    }
    setSubmitting(false);
  };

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
          : "Google sign-in failed. Is Google sign-in enabled in Firebase?"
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
      setAuthError("Wrong email or password.");
    }
    setSigningIn(false);
  };

  /* ——— already a member ——— */
  if (isMember) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card shadow-sm p-8 text-center"
        >
          <BadgeCheck className="h-10 w-10 text-primary mx-auto" />
          <h1 className="mt-4 font-display text-3xl font-bold">Membership active</h1>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            You&apos;re in. Every Cutting Room lesson, worksheet and production
            breakdown is open to you.
          </p>
          <Button size="lg" className="mt-6" onClick={() => onNavigate("premium")}>
            Open The Cutting Room
          </Button>
        </motion.div>
      </div>
    );
  }

  /* ——— sign-in gate (orders must belong to an account) ——— */
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card shadow-sm p-8"
        >
          <h1 className="font-display text-2xl font-bold">Sign in to enroll</h1>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Your membership is tied to an account so it can be restored on any
            device. Sign in first — then pay and unlock.
          </p>
          <Button size="lg" className="mt-6 w-full gap-2" onClick={signInGoogle} disabled={signingIn}>
            {signingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleMark />}
            Continue with Google
          </Button>
          <div className="my-5 flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or email <span className="h-px flex-1 bg-border" />
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ck-email">Email</Label>
              <Input id="ck-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ck-pass">Password</Label>
              <Input id="ck-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <Button variant="outline" className="w-full" onClick={signInEmail} disabled={signingIn}>
              Sign in with email
            </Button>
          </div>
          {authError && <p className="mt-4 text-sm text-destructive">{authError}</p>}
        </motion.div>
      </div>
    );
  }

  /* ——— the checkout itself ——— */
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-muted-foreground">
          Secure checkout · UPI
        </p>
        <h1 className="font-display-lg text-4xl md:text-6xl uppercase mt-2">
          Enroll in {PAYMENT.productName}
        </h1>
        <p className="mt-3 text-muted-foreground max-w-2xl leading-relaxed">
          Three steps: pay by UPI, submit the transaction reference, and your
          membership unlocks the moment it&apos;s verified — usually within a few hours.
        </p>
      </motion.div>

      {!isVpaConfigured() && (
        <div className="mt-8 rounded-xl border border-destructive/40 bg-destructive/5 p-5 text-sm text-destructive leading-relaxed">
          <strong>Owner action needed:</strong> the receiving UPI ID isn&apos;t configured
          yet. Set <code className="font-mono">NEXT_PUBLIC_UPI_VPA</code> (the parent&apos;s
          GPay/Paytm UPI ID) in Vercel → Settings → Environment Variables, then
          redeploy. Buyers currently cannot be charged.
        </div>
      )}

      {step === "pay" ? (
        <div className="mt-10 grid lg:grid-cols-[1fr_420px] gap-8 items-start">
          {/* order summary + UPI actions */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-xl border border-border bg-card shadow-sm p-7 md:p-9"
          >
            <h2 className="font-display text-xl font-bold">Order summary</h2>
            <div className="mt-5 divide-y divide-border text-sm">
              <div className="flex justify-between py-3.5">
                <span className="text-muted-foreground">Plan</span>
                <span className="font-semibold">{PAYMENT.productName} · Annual</span>
              </div>
              <div className="flex justify-between py-3.5">
                <span className="text-muted-foreground">Billed to</span>
                <span className="font-semibold">{user.email}</span>
              </div>
              <div className="flex justify-between py-3.5">
                <span className="text-muted-foreground">Reference</span>
                <span className="font-mono font-semibold tracking-wider">{reference}</span>
              </div>
              <div className="flex justify-between py-3.5 text-base">
                <span className="font-semibold">Total due</span>
                <span className="font-display text-2xl font-bold text-primary">
                  {formatINR(PAYMENT.amount)}
                </span>
              </div>
            </div>

            <div className="mt-7 space-y-4">
              <Button size="lg" className="w-full gap-2" onClick={pay}>
                <Smartphone className="h-4 w-4" />
                Pay {formatINR(PAYMENT.amount)} with any UPI app
              </Button>
              <Button variant="outline" className="w-full gap-2" onClick={copyLink}>
                <Copy className="h-4 w-4" />
                Copy UPI link
              </Button>
              <p className="text-xs text-muted-foreground leading-relaxed">
                The button opens GPay, Paytm, PhonePe or any UPI app with the amount
                and reference pre-filled. On desktop, scan the QR on the right with
                your phone. Include the reference <span className="font-mono">{reference}</span> in
                the note if your app drops it.
              </p>
            </div>
          </motion.section>

          {/* QR + UTR form */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-xl border border-border bg-card shadow-sm p-7 md:p-8"
          >
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <QrCode className="h-5 w-5 text-primary" /> Scan &amp; confirm
            </h2>
            {qrDataUrl ? (
              <div className="mt-5 mx-auto w-fit rounded-lg border border-border bg-paper p-3">
                <img src={qrDataUrl} alt="UPI QR code" className="w-56 h-56" />
              </div>
            ) : (
              <div className="mt-5 flex justify-center p-6"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            )}
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {PAYMENT.payee} · {formatINR(PAYMENT.amount)}
            </p>

            <div className="mt-7 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="ck-name">Name on your UPI app</Label>
                <Input
                  id="ck-name"
                  value={name || user.displayName || ""}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ck-utr">UTR / transaction ID (12 digits)</Label>
                <Input
                  id="ck-utr"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value.replace(/\D/g, "").slice(0, 12))}
                  placeholder="e.g. 402311567890"
                  inputMode="numeric"
                  className="font-mono tracking-wider"
                />
              </div>
              <Button size="lg" className="w-full gap-2" onClick={submitUtr} disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                {submitting ? "Submitting…" : "I've paid — verify my membership"}
              </Button>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                By enrolling you agree that membership is for personal use. Course
                content is the intellectual property of RCU Studios.
              </p>
            </div>
          </motion.section>
        </div>
      ) : (
        /* ——— submitted: awaiting verification ——— */
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-10 max-w-xl mx-auto rounded-xl border border-border bg-card shadow-sm p-8 md:p-10 text-center"
        >
          <Hourglass className="h-10 w-10 text-primary mx-auto" />
          <h2 className="mt-4 font-display text-3xl font-bold">Payment received — verify pending</h2>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            Your order with reference <span className="font-mono font-semibold">{reference}</span> and
            UTR <span className="font-mono font-semibold">{utr}</span> is in the queue.
            Verification usually takes a few hours (max 24). The moment it&apos;s approved,
            this page flips open and The Cutting Room unlocks automatically — no need to
            refresh or contact anyone.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-left max-w-sm mx-auto">
            {[
              "You'll stay signed in — don't sign out of this browser.",
              "The Cutting Room page will show “Membership active”.",
              "You'll also get access on any device you sign in with this account.",
            ].map((t) => (
              <li key={t} className="flex gap-2.5 leading-snug">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => onNavigate("premium")}>
              Back to The Cutting Room
            </Button>
            <Button variant="ghost" onClick={() => onNavigate("home")}>
              Back to home
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
