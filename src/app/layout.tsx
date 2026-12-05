import type { Metadata } from "next";
import { Anton, Inter, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

/* Google AdSense publisher ID — used for site verification and ad serving.
   Override with NEXT_PUBLIC_ADSENSE_CLIENT if it ever changes. */
const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-4715059693960121";

const display = Anton({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const body = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "RCU Studios — Brungi Rahul",
  description:
    "RCU Studios — the official studio of Brungi Rahul, assistant director & filmmaker. Set Notes (free lessons) and The Cutting Room (deep-dive craft classes) for emerging filmmakers.",
  keywords: [
    "RCU Studios",
    "Brungi Rahul",
    "Rahul",
    "filmmaker portfolio",
    "assistant director",
    "scriptwriting lessons",
    "film directing classes",
  ],
  authors: [{ name: "Brungi Rahul" }],
  openGraph: {
    title: "RCU Studios — Brungi Rahul",
    description:
      "Films, Set Notes and craft lessons from assistant director Brungi Rahul.",
    siteName: "RCU Studios",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RCU Studios — Brungi Rahul",
    description:
      "Films, Set Notes and craft lessons from assistant director Brungi Rahul.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} font-sans antialiased bg-background text-foreground`}
      >
        {children}
        {/* AdSense — loads site-wide so Google can verify ownership and serve ads */}
        <Script
          async
          strategy="afterInteractive"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
        <Toaster />
      </body>
    </html>
  );
}
