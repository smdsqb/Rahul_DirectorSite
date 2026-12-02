import type { Metadata } from "next";
import { Playfair_Display, Manrope } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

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
  title: "Rahul — Director's Slate",
  description:
    "The official portfolio and lesson archive of Rahul — assistant director & filmmaker. Set Notes (free lessons) and The Cutting Room (deep-dive craft classes) for emerging filmmakers.",
  keywords: [
    "Rahul",
    "filmmaker portfolio",
    "assistant director",
    "scriptwriting lessons",
    "film directing classes",
    "Director's Slate",
  ],
  authors: [{ name: "Rahul" }],
  openGraph: {
    title: "Rahul — Director's Slate",
    description:
      "Portfolio, Set Notes and craft lessons from an assistant director working in film.",
    siteName: "Rahul — Director's Slate",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rahul — Director's Slate",
    description:
      "Portfolio, Set Notes and craft lessons from an assistant director working in film.",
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
        <Toaster />
      </body>
    </html>
  );
}
