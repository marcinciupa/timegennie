import { liveRevision } from "./configStore";

// What things cost. The provider always says what a job costs us; these numbers say what it costs in credits.
// 1 credit = $0.01. With nothing published the numbers come from .env, so prices stay what they were.

export interface Pack {
  id: string;
  usd: number;
  credits: number;
  extra: string | null;
  tag: string | null;
}

export interface PricingData {
  markup: number; // credits = provider cost × markup × 100
  modelMarkups: Record<string, number>; // one model's own markup, by slug
  fixed: Record<string, number>; // item → credits, whatever the provider charges, as long as the floor holds
  marginFloor: number; // never sell below cost × this
  packs: Pack[];
  customMinUsd: number;
  customMaxUsd: number;
  customTiers: { fromUsd: number; percent: number }[]; // custom amounts get the same extra as the packs
  freeImagesPerDay: number;
  signupCredits: number;
  validityMonths: number;
}

export function defaultPricing(): PricingData {
  return {
    markup: Number(process.env.PRICE_MARKUP ?? "3"),
    modelMarkups: {},
    fixed: {},
    marginFloor: 1.5,
    packs: [
      { id: "starter", usd: 10, credits: 1000, extra: null, tag: null },
      { id: "popular", usd: 25, credits: 2750, extra: "+10% extra", tag: "Most popular" },
      { id: "value", usd: 50, credits: 6000, extra: "+20% extra", tag: "Best value" },
    ],
    customMinUsd: 5,
    customMaxUsd: 1000,
    customTiers: [
      { fromUsd: 25, percent: 10 },
      { fromUsd: 50, percent: 20 },
    ],
    freeImagesPerDay: Number(process.env.FREE_IMAGES_PER_DAY ?? "10"),
    signupCredits: Number(process.env.SIGNUP_CREDITS ?? "0"),
    validityMonths: 12,
  };
}

export async function livePricing(): Promise<PricingData> {
  const rev = await liveRevision("pricing");
  return { ...defaultPricing(), ...((rev?.data ?? {}) as Partial<PricingData>) };
}

// ─── One price ───

export type PriceSource = "markup" | "fixed" | "below-floor";

/** `ownMarkup`: a menu model's own markup (lib/menu.ts), used when the price list sets none for that model. */
export const markupFor = (p: PricingData, model: string, ownMarkup?: number) => p.modelMarkups[model] ?? ownMarkup ?? p.markup;

export function priceOf(p: PricingData, item: string, model: string, usd: number, ownMarkup?: number): { credits: number; source: PriceSource } {
  const byMarkup = Math.max(1, Math.ceil(usd * markupFor(p, model, ownMarkup) * 100));
  const fixed = p.fixed[item];
  if (fixed === undefined) return { credits: byMarkup, source: "markup" };
  if (fixed / 100 >= usd * p.marginFloor) return { credits: fixed, source: "fixed" };
  return { credits: byMarkup, source: "below-floor" };
}
