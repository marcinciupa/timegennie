import { StardustStar } from "./Stardust";

// The price of what the Create button under it will make, as one row. Left: the price in words ("Costs 20 Moments").
// Right: your balance with the star, the same way the header shows it (the star next to a number always means your
// Moments, never a price), and in gold what is missing. Decided 09.11.2026: it sits above the button, nothing is under it.
export function PriceLine({
  cost,
  stardust,
  guest = false,
  note,
  ad,
  onWatchAd,
  className = "",
}: {
  cost: number | null;
  stardust: number | null;
  guest?: boolean;
  note?: string;
  /** Today's rewarded ad: how much one gives and how many are left. */
  ad?: { amount: number; left: number } | null;
  /** Opens the Get Moments choice (the ad first). */
  onWatchAd?: () => void;
  className?: string;
}) {
  const short = stardust !== null && cost !== null && stardust < cost;
  const missing = short ? cost! - stardust! : 0;
  // One ad closes the gap: say so, instead of the red shortfall.
  const oneAd = short && !!ad && ad.left > 0 && missing <= ad.amount && !!onWatchAd;
  return (
    <div className={`flex items-center justify-between gap-3 currency rounded-md px-3 py-2 text-[15px] ${className}`} aria-live="polite">
      <span>
        Costs <strong className="font-semibold tabular-nums">{cost === null ? "…" : cost}</strong> Moments
        {note && <span className="text-muted">, {note}</span>}
      </span>
      {guest ? (
        <span className="text-muted">Sign in to create</span>
      ) : stardust !== null ? (
        <span className="flex items-center gap-2" title="Your Moments">
          {/* The balance exactly as the header shows it: gold star, ink text. Only the shortfall is in the danger red. */}
          <span className="flex items-center gap-2 font-medium tabular-nums text-ink">
            <StardustStar size={14} />
            {stardust.toLocaleString("en-US")}
          </span>
          {oneAd ? (
            <button type="button" onClick={onWatchAd} className="font-medium text-gold hover:brightness-110">
              Watch an ad for {ad!.amount} more
            </button>
          ) : (
            short && <span className="font-medium text-danger">({missing} more needed)</span>
          )}
        </span>
      ) : null}
    </div>
  );
}
