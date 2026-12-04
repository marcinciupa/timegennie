import { EFFECTS, EFFECT_GROUPS, groupSlug, type Effect, type EffectGroup } from "./effects";
import { exampleUrl } from "./exampleUrl";
import type { PublicPricing } from "./pricing";

// One place for URLs, page titles and per-effect copy, so pages, sitemap and schema agree.

export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://timegennie.app";
/** The site's share card (the layout's og.jpg, brand/render-og.mts): for a page that sets its own openGraph, which drops the layout's images */
export const SITE_CARD = { url: "/og.jpg", width: 1200, height: 630, alt: "TimeGennie: one face along the timeline, from a cave painting to the far future" };
/** A page's own share card (public/og/<name>.jpg, brand/render-og.mts) */
export const pageCard = (name: string, alt: string) => ({ url: `/og/${name}.jpg`, width: 1200, height: 630, alt });
export const abs = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE}${path}`);

/** What the effect examples were rendered with, as the app names models (apps/app/src/lib/modelNames.ts DEMO_MODELS):
 *  Fast for most effects, Premium for premium and photo ones. */
export const DEMO_MODEL = { fast: "Fast (LTX-2.5)", premium: "Premium (MiniMax H3)" } as const;

export const effectUrl = (e: Effect) => `/effects/${e.id}`;
export const categoryUrl = (g: EffectGroup) => `/effects/category/${groupSlug(g)}`;
export const clipPath = (e: Effect, n: number) => `/examples/effects/${n === 1 ? e.id : `${e.id}-${n}`}.mp4`;
export const clip = (e: Effect, n: number) => exampleUrl(clipPath(e, n));
export const poster = (e: Effect, n = 1) => clip(e, n).replace(/\.mp4$/, ".jpg");

export function groupBySlug(slug: string): EffectGroup | undefined {
  return EFFECT_GROUPS.find((g) => groupSlug(g) === slug);
}

// The skeleton's video effect copy below (effectHeading, the effect FAQ): no TimeGennie page uses it while photo
// animation is paused (Marcin, 30.11.2026: "it will come back"). Kept for then; do not call it from a picture page.
/** H1 and title phrase — how people search ("AI tornado video generator", "AI action figure generator"). */
const KEEP = new Set(["FPV", "3D", "ASMR", "AI"]);
const titleCase = (t: string) => t.split(" ").map((w) => (KEEP.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");

export function effectHeading(e: Effect): string {
  const name = titleCase(e.name);
  return e.photo || name.endsWith(" Video") ? `AI ${name} Generator` : `AI ${name} Video Generator`;
}

/** Lowercase for running text; keeps "3D", "FPV" and "ASMR" as they are written. */
export function lowerName(name: string): string {
  return name.toLowerCase().replace(/\b3d\b/, "3D").replace(/\bfpv\b/, "FPV").replace(/\basmr\b/, "ASMR");
}

/** "tornado video", "90s home video" (never "90s home video video"). */
export function effectVideo(e: Effect): string {
  const n = lowerName(e.name);
  return n.endsWith(" video") ? n : `${n} video`;
}

/** Short search phrase used as link text in content lists ("Other popular effects"): "AI tornado video", "AI action figure generator".
 *  The footer uses plain names under an "AI … videos" heading — 50 links all starting with "AI" read as keyword stuffing. */
export function effectAnchor(e: Effect): string {
  return e.photo ? `AI ${lowerName(e.name)} generator` : `AI ${effectVideo(e)}`;
}

/** Footer category label as a search phrase. */
// the app's own words for each of its groups (lib/effects.ts EFFECT_GROUPS)
export const GROUP_ANCHOR: Record<EffectGroup, string> = {};

export function effectSubjects(e: Effect): string[] {
  return [e.demoSubject, ...e.moreSubjects].filter(Boolean);
}

/** What the effect does, in plain words (handwritten per effect in effects.ts). */
export function effectIntro(e: Effect): string {
  return e.about;
}

export function effectFaq(e: Effect, p: PublicPricing): { q: string; a: string }[] {
  const lower = lowerName(e.name);
  const video = effectVideo(e);
  const time = e.photo || e.premium ? "about two minutes" : "about a minute";
  return [
    {
      q: `How do I make an AI ${video}?`,
      a: e.photo
        ? `Open ${e.name}, add ${e.photo.label.toLowerCase()}, pick tall, wide or square and tap Create. Your video is ready in ${time}.`
        : `Open ${e.name}, say what should be in it, for example “${e.subjectHint}”, pick tall, wide or square and tap Create. Your video is ready in ${time}.`,
    },
    {
      q: `How much does the ${lower} look cost?`,
      a: `Every video shows its price in Moments (credits) before you create it, and 1 Moments is $0.01. A 5-second video of this look usually costs about ${e.photo || e.premium ? p.items.premium5 : p.items.fast5} Moments. Every account gets 10 free Moments a day, and anything you make pays from it first.`,
    },
    {
      q: `Will my ${video} look like the examples?`,
      a: `Yes. The camera, the light and the style come with the look, so yours will look like the five examples above. ${e.photo ? "Only your photo changes." : "Only the words you type change."}`,
    },
    {
      q: `Can I use the ${video} on TikTok, Reels or YouTube?`,
      a: `Yes. Save the video and post it anywhere, including for your business. Tall fits TikTok, Reels and Shorts, wide fits YouTube.`,
    },
  ];
}

// the app's own words for each of its groups (lib/effects.ts EFFECT_GROUPS)
export const GROUP_INTRO: Record<EffectGroup, string> = {};

/** Category H1 / title (group names like "Use your photo" are instructions, not nouns). */
// the app's own words for each of its groups (lib/effects.ts EFFECT_GROUPS)
export const GROUP_TITLE: Record<EffectGroup, string> = {};

export function groupCount(g: EffectGroup) {
  return EFFECTS.filter((e) => e.group === g).length;
}
