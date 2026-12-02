"use client";

import { useEffect, useRef } from "react";

/**
 * Google AdSense slot.
 *
 * To go live with real ads:
 *  1. Set NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX in your environment
 *     (the SiteShell then loads the AdSense script automatically on every
 *     non-home view).
 *  2. Optionally set NEXT_PUBLIC_ADSENSE_SLOT to your ad unit slot id.
 * Until configured, a tasteful placeholder frame is rendered so the layout
 * stays stable.
 */
declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({
  label = "Advertisement",
  className = "",
  format = "auto",
}: {
  label?: string;
  className?: string;
  format?: string;
}) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const slot = process.env.NEXT_PUBLIC_ADSENSE_SLOT;
  const pushed = useRef(false);

  useEffect(() => {
    if (client && !pushed.current) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushed.current = true;
      } catch {
        // AdSense not ready yet — it will retry on next render cycle.
      }
    }
  }, [client]);

  if (client) {
    return (
      <ins
        className={`adsbygoogle block ${className}`}
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot || undefined}
        data-ad-format={format}
        data-full-width-responsive="true"
        aria-label={label}
      />
    );
  }

  return (
    <div
      className={`ad-frame rounded-xl px-4 py-3 text-center ${className}`}
      role="complementary"
      aria-label={label}
    >
      <span className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
        {label}
      </span>
    </div>
  );
}
