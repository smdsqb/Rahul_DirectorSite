import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

/* Google AdSense publisher ID — used for site verification and ad serving.
   Override with NEXT_PUBLIC_ADSENSE_CLIENT if it ever changes. */
const SITE_URL = "https://directedbyrahul.vercel.app";

const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-4715059693960121";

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
  metadataBase: new URL(SITE_URL),
  title: {
    default: "RCU Studios | Brungi Rahul",
    template: "%s | RCU Studios",
  },
  description:
    "RCU Studios is the official studio of Brungi Rahul, assistant director and filmmaker. Set Notes (free lessons) and The Cutting Room (paid lesson library) for emerging filmmakers.",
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
  creator: "Brungi Rahul",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "RCU Studios | Brungi Rahul",
    description:
      "Films, Set Notes and craft lessons from assistant director Brungi Rahul.",
    siteName: "RCU Studios",
    url: SITE_URL,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RCU Studios | Brungi Rahul",
    description:
      "Films, Set Notes and craft lessons from assistant director Brungi Rahul.",
  },
  // Google Search Console: set NEXT_PUBLIC_GSC_VERIFICATION to the content
  // value of the HTML-tag verification method and it lands here automatically.
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } }
    : {}),
};

/* Structured data so search engines show a proper rich result for the site. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Brungi Rahul",
      jobTitle: "Assistant Director",
      description:
        "Sixteen-year-old assistant director and filmmaker working in professional Indian cinema.",
      url: SITE_URL,
      knowsAbout: [
        "Filmmaking",
        "Assistant directing",
        "Screenwriting",
        "Film production",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "RCU Studios",
      description:
        "Films, Set Notes and craft lessons from assistant director Brungi Rahul.",
      publisher: { "@id": `${SITE_URL}/#person` },
      inLanguage: "en",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${body.variable} ${mono.variable} font-sans antialiased bg-background text-foreground`}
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
