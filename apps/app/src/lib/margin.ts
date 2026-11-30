// Margin is the part of the price we keep: a price three times the cost (×3) keeps 67%. The dashboard's "kept" counts it
// the same way. Prices and the admin API carry the multiplier (price ÷ cost); this only says it in percent, for people.
// What one credit (1 cent of list price) really brings in, measured 10.11.2026 (#T1458): the worst case is a buyer in the
// EU with the $50 pack (+20% credits, VAT 18% inside, EEA card 1.5% + €0.25 + 2% conversion), the best a US card buying
// $10 (no VAT, no extra credits, 7.97% in fees). Net margin = 1 − cost ÷ (credits × this).
export const CENT_NET = { worst: 0.672, best: 0.92 };
export const netMargin = (usdCost: number, credits: number, which: keyof typeof CENT_NET = "worst") => (credits > 0 ? 1 - usdCost / ((credits / 100) * CENT_NET[which]) : null);
export const pct = (v: number | null) => (v === null ? "–" : `${v < 0 ? "−" : ""}${Math.abs(Math.round(v * 100))}%`);

export function marginPct(times: number): string {
  const p = Math.round((1 - 1 / times) * 100);
  return `${p < 0 ? "−" : ""}${Math.abs(p)}%`;
}
