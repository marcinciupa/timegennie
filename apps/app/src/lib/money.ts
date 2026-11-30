// Platform cost, and what is kept after it. deAPI bills fractions of a cent (an image is about $0.0066), so below a dollar
// this shows up to four decimals, as many as the amount needs; from a dollar up, cents are enough.
// Credits and payments are whole cents and keep two decimals (`usd` in the admin panel).
export function usdCost(n: number): string {
  const s = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: Math.abs(n) < 1 ? 4 : 2 });
  return `${n < 0 && /[1-9]/.test(s) ? "\u2212" : ""}$${s}`;
}
