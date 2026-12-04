import { cookies } from "next/headers";
import { PREVIEW_COOKIE, previewDate } from "@/lib/seasonPreview";
import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Instrument_Serif, JetBrains_Mono, Saira_Condensed } from "next/font/google";
import { preconnect } from "react-dom";
import "./globals.css";
import { ConsentScripts, CookieConsent } from "@/components/CookieConsent";
import { MEDIA_URL } from "@/lib/exampleUrl";
import { legalUrl } from "@/lib/legal";
import { PromoBar } from "@/components/PromoBar";
import { currentPromo } from "@/components/promos";
import { stageSeason } from "@/lib/seasons";
import { TheDot } from "@/components/TimeDot";
import { CARD_BASE, shareCard } from "@/lib/shareCards";

const CARD = shareCard("og", "TimeGennie, the photo time machine: one face along the timeline, from a cave painting to the far future");

// Self-hosted at build time: visitors never connect to Google (no IP sent to fonts.googleapis.com — GDPR).
// TimeGennie's three voices (design-system/README.md, a proposal for Marcin): Hanken Grotesk for text, Instrument Serif
// for titles and era names, JetBrains Mono for the machine's readouts (the year, the age, prices).
const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-text", display: "swap" });
// two title faces (Marcin, 30.11.2026): Instrument Serif for the past and now, Saira Condensed for the future (as narrow
// as the serif, so the two keep one rhythm; Unbounded was tried and did not go with it); --font-title
// follows the timeline (lib/timeTone.ts), and the logo wears both: "Time" in the past's, "Gennie" in the future's
const title = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-title-past", display: "swap" });
const titleFuture = Saira_Condensed({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-title-future", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-mono-face", display: "swap" });

export const metadata: Metadata = {
  title: "TimeGennie",
  description: "TimeGennie: sign in and make something of your own.",
  // The app is not indexed: SEO lives on timegennie.app. Two kinds of page say otherwise themselves (#T1553): Explore, and
  // the page of a creation its owner shared as Public.
  robots: { index: false, follow: false },
  // a link to any panel page still shows the site's card in a chat or a feed; a page with its own sets it
  metadataBase: CARD_BASE,
  openGraph: { type: "website", siteName: "TimeGennie", images: CARD.openGraph!.images },
  twitter: CARD.twitter,
};

// Phone browsers tint their own bars with this, so the page runs edge to edge.
// one theme, the darkroom (Marcin, 30.11.2026: no light mode); on the timeline its tones follow the time (TimeMachine)
export const viewport: Viewport = { themeColor: "#14120F" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const preview = previewDate(process.env.NODE_ENV === "development" ? (await cookies()).get(PREVIEW_COOKIE)?.value : undefined);
  // The first picture on most pages comes from there, so the connection is ready before the browser asks.
  if (MEDIA_URL) preconnect(MEDIA_URL);
  return (
    <html lang="en" data-theme="dark" className={`${text.variable} ${title.variable} ${titleFuture.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
      </head>
      <body className={`min-h-screen ${currentPromo(preview) ? "has-promo" : ""}`}>
        {/* what is new, as in NitroGennie; phones get it behind the bell in the header (PromoBell) */}
        <PromoBar className="hidden md:block" day={preview?.toISOString()} />
        {stageSeason(preview) && <div aria-hidden="true" className={`tg-season-bg tg-season-${stageSeason(preview)}`} />}
        {children}
        {/* the one dot, TimeGennie's voice (components/TimeDot.tsx) */}
        <TheDot />
        <CookieConsent policyUrl={legalUrl("cookies")} />
        <ConsentScripts />
      </body>
    </html>
  );
}
