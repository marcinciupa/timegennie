"use client";

import { useEffect, useState } from "react";

// The numbers people see in the app's own pages: free images, packs. Starts from what was true when this was written,
// so nothing jumps while it loads; the server decides what anything really costs.

export interface PublicPricing {
  freeImagesPerDay: number;
  validityMonths: number;
  items: { fast5: number; premium5: number; premium10: number; talking: number; proImage: number; upscaleHd: number; edit: number };
  packs: { id: string; usd: number; credits: number; extra: string | null; tag: string | null }[];
  customMinUsd: number;
  customMaxUsd: number;
  customTiers: { fromUsd: number; percent: number }[];
}

export const DEFAULT_PUBLIC_PRICING: PublicPricing = {
  freeImagesPerDay: 10,
  validityMonths: 12,
  items: { fast5: 20, premium5: 42, premium10: 64, talking: 21, proImage: 17, upscaleHd: 4, edit: 21 },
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
};

let once: Promise<PublicPricing> | null = null;

export function usePublicPricing(): PublicPricing {
  const [p, setP] = useState(DEFAULT_PUBLIC_PRICING);
  useEffect(() => {
    once ??= fetch("/api/public/pricing")
      .then((r) => (r.ok ? (r.json() as Promise<PublicPricing>) : DEFAULT_PUBLIC_PRICING))
      .catch(() => DEFAULT_PUBLIC_PRICING);
    let alive = true;
    void once.then((v) => alive && setP(v));
    return () => {
      alive = false;
    };
  }, []);
  return p;
}
