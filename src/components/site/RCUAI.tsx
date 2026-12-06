"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Bot, Clapperboard, Loader2, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChatMarkdown } from "./ChatMarkdown";
import type { Post } from "./types";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "How do I block a scene?",
  "What goes on a call sheet?",
  "Tips for my first short film?",
];

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1" aria-label="RCU AI is typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-primary"
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

export function RCUAI({ posts = [] }: { posts?: Post[] }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // keep the latest message in view
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, thinking, open]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || thinking) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setThinking(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next,
          // Ground the chat in Rahul's actual posts so it never drifts into
          // generic internet advice. Trimmed to keep the payload sane.
          context: posts.slice(0, 30).map((p) => ({
            title: p.title,
            category: p.category,
            tier: p.tier,
            excerpt: p.excerpt,
            content: p.content.slice(0, 1200),
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            data.reply ||
            data.error ||
            "Something went wrong on my end. Try that again.",
        },
      ]);
    } catch {
      setMessages([
        ...next,
        {
          role: "assistant",
          content: "Couldn't reach the server. Check your connection and try again.",
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <>
      {/* floating launcher — big, labeled, impossible to miss */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 260, damping: 20 }}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-3"
      >
        <AnimatePresence>
          {!open && (
            <motion.button
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(true)}
              className="rounded-full bg-card border border-border shadow-lg pl-4 pr-5 py-3 flex items-center gap-2 hover:border-primary/50 transition-colors"
              aria-label="Open RCU AI chat"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold tracking-wide">Ask RCU AI</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
            </motion.button>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setOpen((o) => !o)}
          className="h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-[0_12px_32px_-6px_oklch(0.79_0.13_80/0.45)] flex items-center justify-center"
          aria-label={open ? "Close RCU AI chat" : "Chat with RCU AI"}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={open ? "close" : "open"}
              initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
              transition={{ duration: 0.18 }}
              className="flex"
            >
              {open ? <X className="h-7 w-7" /> : <Sparkles className="h-7 w-7" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </motion.div>

      {/* chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="fixed bottom-28 right-4 left-4 sm:left-auto sm:right-5 sm:w-[400px] z-50 rounded-xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col"
            style={{ maxHeight: "min(580px, calc(100dvh - 9rem))" }}
            role="dialog"
            aria-label="RCU AI chat"
          >
            {/* header */}
            <div className="bg-ink text-paper px-5 py-4 flex items-center gap-3 shrink-0 border-b border-border">
              <span className="h-10 w-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                <Bot className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="font-display text-base">RCU AI</p>
                <p className="text-[10px] font-mono tracking-[0.25em] text-paper/60 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  On-set, always
                </p>
              </div>
              <p className="ml-auto text-[9px] font-mono tracking-[0.2em] text-paper/40">
                GROQ · FAST
              </p>
            </div>

            {/* messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto nice-scroll px-4 py-4 space-y-3"
            >
              {messages.length === 0 && (
                <div className="text-center py-4">
                  <Clapperboard className="h-8 w-8 mx-auto text-primary" />
                  <p className="mt-3 text-sm font-semibold">
                    Hey! I&apos;m RCU AI, your set assistant.
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed px-2">
                    I only speak from Rahul&apos;s own notes on this site, and I
                    cite them. Ask me about blocking, call sheets,
                    scriptwriting, surviving your first set.
                  </p>
                </div>
              )}

              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-secondary text-foreground rounded-bl-sm border border-border"
                    }`}
                  >
                    {m.role === "user" ? (
                      <span className="text-sm leading-relaxed whitespace-pre-wrap">
                        {m.content}
                      </span>
                    ) : (
                      <ChatMarkdown content={m.content} />
                    )}
                  </div>
                </motion.div>
              ))}

              {thinking && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-sm bg-secondary border border-border px-4 py-2">
                    <TypingDots />
                  </div>
                </div>
              )}

              {/* suggestion chips — only before the first message */}
              {messages.length === 0 && !thinking && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* input */}
            <div className="border-t border-border p-3 flex items-center gap-2 shrink-0 bg-background/60">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send(input)}
                placeholder="Ask about the craft…"
                aria-label="Message RCU AI"
                className="rounded-full"
                maxLength={500}
              />
              <Button
                size="icon"
                className="rounded-full h-10 w-10 shrink-0"
                onClick={() => send(input)}
                disabled={thinking || !input.trim()}
                aria-label="Send message"
              >
                {thinking ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
