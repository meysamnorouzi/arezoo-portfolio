import type { Metadata, Viewport } from "next";
import { Caveat, Cormorant_Garamond, Vazirmatn } from "next/font/google";
import { Gift } from "@/components/gift/Gift";
import "./gift.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--g-serif",
  display: "swap",
});

const hand = Caveat({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--g-hand",
  display: "swap",
});

const persian = Vazirmatn({
  subsets: ["arabic"],
  weight: ["300", "400", "500"],
  variable: "--g-fa",
  display: "swap",
});

// Private: not linked, not in the sitemap, and kept out of search results.
export const metadata: Metadata = {
  title: { absolute: "For you ♡" },
  description: "A little secret.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  openGraph: {
    title: "Something is waiting for you ♡",
    description: "A little secret. Enter the code to open it.",
  },
  twitter: {
    title: "Something is waiting for you ♡",
    description: "A little secret. Enter the code to open it.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0710",
};

export default function ForYouPage() {
  return <Gift className={`${serif.variable} ${hand.variable} ${persian.variable}`} />;
}
