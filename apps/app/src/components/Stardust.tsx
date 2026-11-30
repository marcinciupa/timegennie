// Moments — the user-facing name of credits (1 Moment = $0.01) — and its star, always the neon yellow (--color-gold).
// Same glyph as the mobile app (Figma node 3048:2120, design-system README "Moments").
// Internals (API, DB, admin, MCP) keep saying "credits"; only what the user reads says Moments.

import { useId } from "react";

export const STARDUST_STAR_PATH =
  "M11.0732 0L14.0658 7.95525L22.002 11.1033L14.0658 14.0838L11.0742 22L7.9362 14.0838L0 11.1033L7.9362 7.95525L11.0732 0Z";

export function StardustStar({ size = 12, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-label="Moments" className={`inline-block shrink-0 text-gold ${className}`}>
      <path d={STARDUST_STAR_PATH} fill="currentColor" />
    </svg>
  );
}

/** An amount with the gold star after it: "20 ★". */
export function Stardust({ n, size = 12, className = "" }: { n: number | string; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 tabular-nums ${className}`}>
      {typeof n === "number" ? n.toLocaleString("en-US") : n}
      <StardustStar size={size} />
    </span>
  );
}

/** The mobile Create orb as an inline glyph: a rounded diamond with the Moments star cut out of it. */
export function WishGlyph({ size = 20, className = "" }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={`inline-block shrink-0 ${className}`}>
      <defs>
        <mask id={id}>
          <rect width="24" height="24" fill="#fff" />
          <g transform="translate(12 12) scale(0.45) translate(-11 -11)">
            <path d={STARDUST_STAR_PATH} fill="#000" />
          </g>
        </mask>
      </defs>
      <rect x="4.5" y="4.5" width="15" height="15" rx="3.5" transform="rotate(45 12 12)" fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}
