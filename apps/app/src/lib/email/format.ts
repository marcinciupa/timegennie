// How emails write dates, credits and money. Client-safe, no imports: lib/credits.ts and lib/payments.ts use the same.

/** "November 12, 2026" (UTC, so the server's clock zone never changes a date). */
export const longDate = (d: Date) => d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

/** "November 12, 2026, 09:41 UTC" */
export const dateTime = (d: Date) => `${longDate(d)}, ${d.toISOString().slice(11, 16)} UTC`;

export const num = (n: number) => n.toLocaleString("en-US");

/** "1 credit", "1,100 credits" */
export const words = (n: number) => `${num(n)} ${n === 1 ? "credit" : "credits"}`;

/** "$10.00" from cents. */
export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
