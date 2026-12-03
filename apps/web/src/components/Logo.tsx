import { DotSpot } from "./TimeDot";

// Temporary TimeGennie logo (Marcin, 13.11.2026): the name in the title script, no icon (the TimeGennie icon,
// brand/icon-figma from Marcin's Figma, is the favicon and app icon only). Marcin designs the real logo later.
// `compact` is kept for the headers' call sites; the name is short enough for phones.
export function Logo({ height = 30, className = "" }: { height?: number; className?: string; compact?: boolean }) {
  return (
    <span className={`flex items-center ${className}`} style={{ height }}>
      {/* the glyphs (no descenders) center on the header: a touch lower than the line box (Marcin, 30.11.2026) */}
      {/* the name across time (Marcin, 30.11.2026): "Time" in the past's serif, "Gennie" in the future's face, fixed
          whatever the page's tone, and between them the red dot of Now, as on the timeline's axis */}
      <span className="inline-block translate-y-[0.06em] leading-none text-ink" style={{ fontSize: height * 1.15 }}>
        <span style={{ fontFamily: "var(--font-title-past), ui-serif, Georgia, serif", fontStyle: "italic" }}>Time</span>
        {/* the dot's home (Marcin, 03.12.2026): the one dot of TimeDot stands here when it has nothing to say elsewhere */}
        <DotSpot rank={0} color="#FF5F45" className="tdot-logo mx-[0.09em] h-[0.17em] w-[0.17em] align-[0.16em]" style={{ ["--ring" as string]: "0.07em" }} />
        <span style={{ fontFamily: "var(--font-title-future), ui-sans-serif, sans-serif", fontWeight: 500 }}>Gennie</span>
      </span>
    </span>
  );
}
