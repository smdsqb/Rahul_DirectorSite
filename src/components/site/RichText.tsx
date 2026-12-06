"use client";

import React from "react";

/**
 * Lightweight renderer for the lesson text format used on the site:
 * supports ## headings, **bold**, *italic*, "> " quotes, "- " lists,
 * "1." lists, ![photo](url) image lines and paragraphs.
 * Deliberately simple — no external markdown dependency needed for text lessons.
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // split on **bold** and *italic*
  const regex = /(\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  const parts = text.split(regex);
  parts.forEach((part, i) => {
    if (!part) return;
    if (part.startsWith("**") && part.endsWith("**")) {
      nodes.push(
        <strong key={`${keyPrefix}-b${i}`} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    } else if (part.startsWith("*") && part.endsWith("*")) {
      nodes.push(<em key={`${keyPrefix}-i${i}`}>{part.slice(1, -1)}</em>);
    } else {
      nodes.push(<React.Fragment key={`${keyPrefix}-t${i}`}>{part}</React.Fragment>);
    }
  });
  return nodes;
}

export function RichText({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let quote: string[] | null = null;

  const flushList = (key: string) => {
    if (!list) return;
    const { ordered, items } = list;
    blocks.push(
      ordered ? (
        <ol key={key} className="my-4 space-y-2 pl-6 list-decimal marker:text-primary marker:font-semibold">
          {items.map((it, i) => (
            <li key={i}>{renderInline(it, `${key}-${i}`)}</li>
          ))}
        </ol>
      ) : (
        <ul key={key} className="my-4 space-y-2 pl-6 list-disc marker:text-primary">
          {items.map((it, i) => (
            <li key={i}>{renderInline(it, `${key}-${i}`)}</li>
          ))}
        </ul>
      )
    );
    list = null;
  };

  const flushQuote = (key: string) => {
    if (!quote) return;
    blocks.push(
      <blockquote
        key={key}
        className="my-5 border-l-4 border-primary/60 pl-5 py-1 italic text-muted-foreground"
      >
        {quote.map((q, i) => (
          <p key={i} className={i > 0 ? "mt-2" : ""}>
            {renderInline(q, `${key}-${i}`)}
          </p>
        ))}
      </blockquote>
    );
    quote = null;
  };

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    const key = `blk-${idx}`;
    // image line: ![alt text](https://...)
    const img = line.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/);
    if (img) {
      flushList(`${key}-l`);
      flushQuote(`${key}-q`);
      blocks.push(
        <img
          key={key}
          src={img[2]}
          alt={img[1] || "Photo from the set"}
          loading="lazy"
          className="my-5 w-full rounded-xl border border-border"
        />
      );
      return;
    }
    if (/^##\s+/.test(line)) {
      flushList(`${key}-l`);
      flushQuote(`${key}-q`);
      blocks.push(
        <h3
          key={key}
          className="font-display text-xl md:text-2xl mt-8 mb-3 text-foreground flex items-center gap-3"
        >
          <span className="h-5 w-1.5 rounded-full bg-primary inline-block" />
          {line.replace(/^##\s+/, "")}
        </h3>
      );
      return;
    }
    if (/^>\s?/.test(line)) {
      flushList(`${key}-l`);
      if (!quote) quote = [];
      quote.push(line.replace(/^>\s?/, ""));
      return;
    }
    if (/^-\s+/.test(line)) {
      flushQuote(`${key}-q`);
      if (!list || list.ordered) {
        flushList(`${key}-l`);
        list = { ordered: false, items: [] };
      }
      list.items.push(line.replace(/^-\s+/, ""));
      return;
    }
    if (/^\d+\.\s+/.test(line)) {
      flushQuote(`${key}-q`);
      if (!list || !list.ordered) {
        flushList(`${key}-l`);
        list = { ordered: true, items: [] };
      }
      list.items.push(line.replace(/^\d+\.\s+/, ""));
      return;
    }
    if (line.trim() === "") {
      /* A blank line must not chop a list (or a quote) into pieces — the
         formatter likes to put blank lines between items, and each piece
         would restart its own numbering ("1. 1. 1."). Peek past the blank
         lines: if the next non-blank line continues the same list or the
         same quote, keep the block open and just drop the blank line. */
      let peek = idx + 1;
      while (peek < lines.length && lines[peek].trim() === "") peek++;
      const next = peek < lines.length ? lines[peek].trimEnd() : "";
      const continuesList =
        list &&
        !quote &&
        (list.ordered ? /^\d+\.\s+/.test(next) : /^-\s+/.test(next));
      const continuesQuote = quote && /^>\s?/.test(next);
      if (!continuesList && !continuesQuote) {
        flushList(`${key}-l`);
        flushQuote(`${key}-q`);
      }
      return;
    }
    flushList(`${key}-l`);
    flushQuote(`${key}-q`);
    blocks.push(
      <p key={key} className="my-4 leading-relaxed text-foreground/85">
        {renderInline(line, key)}
      </p>
    );
  });
  flushList("blk-end");
  flushQuote("blk-end-q");

  return <div>{blocks}</div>;
}
