// What people can buy. Client-safe: the credits page shows these numbers and the server charges from the same rules.
// The numbers are set on the Pricing page; the defaults below are the same ones lib/prices.ts starts from.

export interface PackTerms {
  packs: { id: string; usd: number; credits: number }[];
  customMinUsd: number;
  customMaxUsd: number;
  customTiers: { fromUsd: number; percent: number }[];
}

export const DEFAULT_TERMS: PackTerms = {
  packs: [
    { id: "starter", usd: 10, credits: 1000 },
    { id: "popular", usd: 25, credits: 2750 },
    { id: "value", usd: 50, credits: 6000 },
  ],
  customMinUsd: 5,
  customMaxUsd: 1000,
  customTiers: [
    { fromUsd: 25, percent: 10 },
    { fromUsd: 50, percent: 20 },
  ],
};

export type PackPick = string; // a pack's id, or "custom"

/** A custom amount gets the same extra as the packs: whole credits, no rounding. */
export const creditsFor = (usd: number, t: PackTerms = DEFAULT_TERMS) => usd * (100 + t.customTiers.filter((x) => usd >= x.fromUsd).reduce((best, x) => Math.max(best, x.percent), 0));

export const isPackPick = (v: unknown, t: PackTerms = DEFAULT_TERMS): v is PackPick => v === "custom" || t.packs.some((p) => p.id === v);

/** The server's price for a choice. Null when the choice is not on sale. */
export function quotePack(pick: unknown, customUsd?: unknown, t: PackTerms = DEFAULT_TERMS): { pick: PackPick; usd: number; paidCredits: number; bonusCredits: number } | null {
  if (!isPackPick(pick, t)) return null;
  const pack = t.packs.find((p) => p.id === pick);
  const usd = pack ? pack.usd : Number(customUsd);
  if (!pack && (!Number.isInteger(usd) || usd < t.customMinUsd || usd > t.customMaxUsd)) return null;
  const paidCredits = usd * 100;
  return { pick, usd, paidCredits, bonusCredits: (pack ? pack.credits : creditsFor(usd, t)) - paidCredits };
}

// EU right of withdrawal (Directive 2011/83 art. 16(m)): shown next to the checkbox, stored with the payment and
// repeated in the confirmation email. Changing it changes what buyers agree to, so change it together with the Terms.
export const WITHDRAWAL_TEXT = "Add my credits right away. I understand that I lose my 14-day right of withdrawal once they are added.";
