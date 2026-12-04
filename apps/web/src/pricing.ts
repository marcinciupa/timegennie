// Every price the landing shows comes from the app, so one change in the admin panel updates all of it.
// The numbers below are for when the app can't be reached, for example during a build.

export interface PublicPricing {
  creditUsd: number;
  freeImagesPerDay: number;
  validityMonths: number;
  items: { fast5: number; premium5: number; premium10: number; talking: number; proImage: number; upscaleHd: number; edit: number };
  packs: { id: string; usd: number; credits: number; extra: string | null; tag: string | null }[];
  customMinUsd: number;
  customMaxUsd: number;
}

export const FALLBACK_PRICING: PublicPricing = {
  creditUsd: 0.01,
  freeImagesPerDay: 10,
  validityMonths: 12,
  items: { fast5: 20, premium5: 42, premium10: 64, talking: 21, proImage: 17, upscaleHd: 4, edit: 15 },
  packs: [
    { id: "starter", usd: 10, credits: 1000, extra: null, tag: null },
    { id: "popular", usd: 25, credits: 2750, extra: "+10% extra", tag: "Most popular" },
    { id: "value", usd: 50, credits: 6000, extra: "+20% extra", tag: "Best value" },
  ],
  customMinUsd: 5,
  customMaxUsd: 1000,
};

const SOURCE = process.env.APP_INTERNAL_URL || process.env.NEXT_PUBLIC_APP_URL || "https://app.timegennie.app";

const looksRight = (j: Partial<PublicPricing> | null): j is PublicPricing =>
  typeof j?.freeImagesPerDay === "number" && typeof j?.items?.fast5 === "number" && typeof j?.items?.premium5 === "number" && Array.isArray(j?.packs) && j.packs.length > 0;

/** Pages built with this refresh themselves every few minutes. */
export async function publicPricing(): Promise<PublicPricing> {
  try {
    const r = await fetch(`${SOURCE}/api/public/pricing`, { next: { revalidate: 120 }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) return FALLBACK_PRICING;
    const j = (await r.json()) as Partial<PublicPricing>;
    // an app from before a price was added still answers: the missing ones fall back
    return looksRight(j) ? { ...j, items: { ...FALLBACK_PRICING.items, ...j.items } } : FALLBACK_PRICING;
  } catch {
    return FALLBACK_PRICING;
  }
}
