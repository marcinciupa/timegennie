import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Instrument_Serif, JetBrains_Mono, Saira_Condensed } from "next/font/google";
import { preconnect } from "react-dom";
import "./globals.css";
import { ConsentScripts, CookieConsent } from "@/components/CookieConsent";
import { MEDIA_URL } from "@/exampleUrl";
import { cookies } from "next/headers";
import { PromoBar } from "@/components/PromoBar";
import { PREVIEW_COOKIE, previewDate } from "@/seasonPreview";
import { stageSeason } from "@/seasons";
import { APP } from "@/components/Chrome";
import { TheDot } from "@/components/TimeDot";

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

const site = process.env.NEXT_PUBLIC_SITE_URL || "https://timegennie.ai";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  // the app's own title and description: the search phrase first (applamp rule)
  title: "TimeGennie: an AI time machine for your photo",
  description: "See your own face as a cave painting, a daguerreotype, a 1990s snapshot or a picture from a future that never came. Older or younger, in any time. Free Moments every day.",
  // no canonical here: a page without its own (a 404) would point at the home page (SEO audit 30.11.2026)
  openGraph: {
    title: "TimeGennie: your photo through time",
    description: "See your own face as a cave painting, a daguerreotype, a 1990s snapshot or a picture from a future that never came. Older or younger, in any time.",
    url: site,
    siteName: "TimeGennie",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "TimeGennie" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

// Phone browsers tint their own bars with this, so the page runs edge to edge.
// one theme, the darkroom (Marcin, 30.11.2026: no light mode); on the timeline its tones follow the time (TimeMachine)
// the bar and the spotlight follow the day: the landing is rebuilt at most an hour late (as the siblings do)
export const revalidate = 3600;

export const viewport: Viewport = { themeColor: "#14120F" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The first picture on most pages comes from there, so the connection is ready before the browser asks.
  if (MEDIA_URL) preconnect(MEDIA_URL);
  const day = previewDate(process.env.NODE_ENV === "development" ? (await cookies()).get(PREVIEW_COOKIE)?.value : undefined);
  const stage = stageSeason(day);
  return (
    <html lang="en" data-theme="dark" className={`${text.variable} ${title.variable} ${titleFuture.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
      </head>
      <body className="min-h-screen">
        {/* what is new, as in NitroGennie: opens the app with the look picked */}
        <PromoBar appUrl={APP} day={day?.toISOString()} />
        {stage && <div aria-hidden="true" className={`tg-season-bg tg-season-${stage}`} />}
        {children}
        {/* the one dot, TimeGennie's voice (components/TimeDot.tsx) */}
        <TheDot />
        <CookieConsent policyUrl="/cookies" />
        <ConsentScripts />
      </body>
    </html>
  );
}
