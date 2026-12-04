
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";

const SITE_URL = "https://pikora-nu.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "PIKORA – Play Free Online Poker",
    template: "%s | PIKORA",
  },

  description:
    "Play free online Texas Hold'em poker on PIKORA. Join multiplayer poker games, challenge AI bots, create private tables and play with friends.",

  applicationName: "PIKORA",

  keywords: [
    "PIKORA",
    "free online poker",
    "play poker online",
    "Texas Hold'em online",
    "multiplayer poker",
    "private poker tables",
    "online poker with friends",
    "poker against bots",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "PIKORA",
    title: "PIKORA – Play Free Online Poker",
    description:
      "Play free Texas Hold'em poker on PIKORA. Join multiplayer games, play against bots and create private poker tables with friends.",
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: "PIKORA – Play Free Online Poker",
    description:
      "Play free online Texas Hold'em poker. Join multiplayer games and private tables on PIKORA.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090B0F",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Analytics />
        {children}
      </body>
    </html>
  );
}
