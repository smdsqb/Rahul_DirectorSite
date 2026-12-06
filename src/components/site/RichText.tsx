"use client";

import React from "react";

/**
 * Lightweight renderer for the lesson text format used on the site:
 * supports ## headings, **bold**, *italic*, "- " lists, "1." lists,
 * ![photo](url) image lines and paragraphs.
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

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    const key = `blk-${idx}`;
    // image line: ![alt text](https://...)
    const img = line.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/);
    if (img) {
      flushList(`${key}-l`);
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
    if (/^-\s+/.test(line)) {
      if (!list || list.ordered) {
        flushList(`${key}-l`);
        list = { ordered: false, items: [] };
      }
      list.items.push(line.replace(/^-\s+/, ""));
      return;
    }
    if (/^\d+\.\s+/.test(line)) {
      if (!list || !list.ordered) {
        flushList(`${key}-l`);
        list = { ordered: true, items: [] };
      }
      list.items.push(line.replace(/^\d+\.\s+/, ""));
      return;
    }
    if (line.trim() === "") {
      flushList(`${key}-l`);
      return;
    }
    flushList(`${key}-l`);
    blocks.push(
      <p key={key} className="my-4 leading-relaxed text-foreground/85">
        {renderInline(line, key)}
      </p>
    );
  });
  flushList("blk-end");

  return <div>{blocks}</div>;
}
