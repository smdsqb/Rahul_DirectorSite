"use client";

import React from "react";

/**
 * Compact markdown renderer for AI chat replies.
 * Supports: **bold**, *italic*, `code`, ## / ### headings,
 * "- " bullet lists, "1." numbered lists and paragraphs.
 * Sized for the chat bubble — deliberately smaller than RichText.
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;
  const parts = text.split(regex);
  parts.forEach((part, i) => {
    if (!part) return;
    if (part.startsWith("**") && part.endsWith("**")) {
      nodes.push(
        <strong key={`${keyPrefix}-b${i}`} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    } else if (part.startsWith("`") && part.endsWith("`")) {
      nodes.push(
        <code
          key={`${keyPrefix}-c${i}`}
          className="rounded bg-secondary px-1 py-0.5 text-[0.85em] font-mono text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    } else if (part.startsWith("*") && part.endsWith("*")) {
      nodes.push(<em key={`${keyPrefix}-i${i}`}>{part.slice(1, -1)}</em>);
    } else {
      nodes.push(<React.Fragment key={`${keyPrefix}-t${i}`}>{part}</React.Fragment>);
    }
  });
  return nodes;
}

export function ChatMarkdown({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushList = (key: string) => {
    if (!list) return;
    const { ordered, items } = list;
    blocks.push(
      ordered ? (
        <ol key={key} className="my-2 space-y-1 pl-5 list-decimal marker:text-primary marker:font-semibold">
          {items.map((it, i) => (
            <li key={i} className="pl-0.5">{renderInline(it, `${key}-${i}`)}</li>
          ))}
        </ol>
      ) : (
        <ul key={key} className="my-2 space-y-1 pl-5 list-disc marker:text-primary">
          {items.map((it, i) => (
            <li key={i} className="pl-0.5">{renderInline(it, `${key}-${i}`)}</li>
          ))}
        </ul>
      )
    );
    list = null;
  };

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    const key = `blk-${idx}`;
    if (/^#{2,4}\s+/.test(line)) {
      flushList(`${key}-l`);
      blocks.push(
        <p key={key} className="mt-3 mb-1.5 font-semibold text-foreground first:mt-0">
          {renderInline(line.replace(/^#{2,4}\s+/, ""), key)}
        </p>
      );
      return;
    }
    if (/^[-*]\s+/.test(line)) {
      if (!list || list.ordered) {
        flushList(`${key}-l`);
        list = { ordered: false, items: [] };
      }
      list.items.push(line.replace(/^[-*]\s+/, ""));
      return;
    }
    if (/^\d+[.)]\s+/.test(line)) {
      if (!list || !list.ordered) {
        flushList(`${key}-l`);
        list = { ordered: true, items: [] };
      }
      list.items.push(line.replace(/^\d+[.)]\s+/, ""));
      return;
    }
    if (line.trim() === "") {
      flushList(`${key}-l`);
      return;
    }
    flushList(`${key}-l`);
    blocks.push(
      <p key={key} className="my-1.5 leading-relaxed first:mt-0 last:mb-0">
        {renderInline(line, key)}
      </p>
    );
  });
  flushList("blk-end");

  return <div className="text-sm leading-relaxed">{blocks}</div>;
}
