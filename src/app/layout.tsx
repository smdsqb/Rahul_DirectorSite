import type { Metadata } from "next";
import { Playfair_Display, Manrope } from "next/font/google";
import Script from "next/script";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Analytics } from "@vercel/analytics/next";

/* Google AdSense publisher ID — used for site verification and ad serving.
   Override with NEXT_PUBLIC_ADSENSE_CLIENT if it ever changes. */
const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-4715059693960121";

const display = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const body = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const mono = Manrope({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Brungi Rahul — Director's Slate",
  description:
    "The official portfolio and lesson archive of Brungi Rahul — assistant director & filmmaker. Set Notes (free lessons) and The Cutting Room (deep-dive craft classes) for emerging filmmakers.",
  keywords: [
    "Brungi Rahul",
    "Rahul",
    "filmmaker portfolio",
    "assistant director",
    "scriptwriting lessons",
    "film directing classes",
    "Director's Slate",
  ],
  authors: [{ name: "Brungi Rahul" }],
  openGraph: {
    title: "Brungi Rahul — Director's Slate",
    description:
      "Portfolio, Set Notes and craft lessons from assistant director Brungi Rahul.",
    siteName: "Brungi Rahul — Director's Slate",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Brungi Rahul — Director's Slate",
    description:
      "Portfolio, Set Notes and craft lessons from assistant director Brungi Rahul.",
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
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
