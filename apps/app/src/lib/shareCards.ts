import type { Metadata } from "next";

// The panel's share cards (1200 x 630, public/og*.jpg), drawn by brand/render-og.mts with the landing's. A creation's own
// page (/s/<token>) shares the creation instead.
// the same address as lib/oauth.ts BASE (not imported: that module brings the database with it)
export const CARD_BASE = new URL((process.env.NEXTAUTH_URL || "http://localhost:3218").replace(/\/$/, ""));

/** A card's Open Graph and X images: "og" for the default (the site's card), "og/<name>" for a page's own. */
export function shareCard(name: string, alt: string): Pick<Metadata, "openGraph" | "twitter"> & { image: { url: string; width: number; height: number; alt: string } } {
  const image = { url: `/${name}.jpg`, width: 1200, height: 630, alt };
  return { image, openGraph: { images: [image] }, twitter: { card: "summary_large_image", images: [image.url] } };
}
