"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowsClockwise, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import type { GenerationDto } from "@/lib/dto";
import { RATIO_CLASS, isVideo, kindLabel, statusLine } from "./Media";
import { isRunning } from "./useGenerations";
import { PRODUCT_TAG, productAgain, productNames } from "@/lib/product";

// Grid tile: a lazy poster image; the small silent preview is only mounted while hovered.
// Nothing video-related loads until the pointer is on the card.
export function MediaCard({ g, onOpen }: { g: GenerationDto; onOpen: (g: GenerationDto) => void }) {
  const [hover, setHover] = useState(false);
  const busy = isRunning(g);
  const video = isVideo(g);
  // what the card says: a creation made from the product's picks says what was picked (lib/product.ts), anything else
  // its words, never a long prompt built from picks (those start "Edit this photo")
  const picked = g.picks != null;
  // TimeGennie: a print says its stop on the timeline (its name, its year as the tag), never the prompt behind it
  const caption = g.stop ? g.stop.name : picked ? productNames(g.picks).join(", ") || null : g.prompt.startsWith("Edit this photo") ? null : g.prompt;
  const tag = g.stop ? g.stop.when : picked ? PRODUCT_TAG : kindLabel(g);
  const from = g.picksFrom;
  const again = picked ? productAgain(g.id) : null;
  // What to do next with it, on the card while the pointer is on it: open it again on the product's page, save it.
  // Not on the phone wall (no pointer to hover with): there the full-screen view has its actions.
  const done = g.status === "DONE" && !!g.url;
  const actions: { label: string; href: string; icon: PhosphorIcon; download?: boolean }[] = !done
    ? []
    : [
        ...(again ? [{ label: again.label, href: again.href, icon: ArrowsClockwise }] : []),
        { label: "Save", href: g.url!, icon: DownloadSimple, download: true },
      ];
  return (
    <div className="group/card relative">
    <button
      onClick={() => onOpen(g)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      // The Constellation card's look: no outline, the media fills the tile, the label on a top gradient, the prompt on a bottom one.
      aria-label={caption ? `${tag}: ${caption}` : tag}
      className="group relative block w-full overflow-hidden rounded-xl bg-raised text-left max-sm:rounded-none"
    >
      {/* On a phone every tile has the same shape, whatever the creation's own. */}
      {/* any "w:h" the creation has (TimeGennie's prints are 4:5), not only the three video shapes */}
      <span className={`relative block ${RATIO_CLASS[g.aspect] ?? (ratioOf(g.aspect) ? "" : "aspect-video")} bg-raised max-sm:!aspect-[3/4]`} style={RATIO_CLASS[g.aspect] ? undefined : { aspectRatio: ratioOf(g.aspect) ?? undefined }}>
        {g.status === "DONE" && (g.poster || g.url) ? (
          <>
            {g.poster ? (
              // no alt text: while a big picture loads the browser drew its words over the whole tile (Marcin 24.11.2026);
              // the card's own label already says what it is
              // eslint-disable-next-line @next/next/no-img-element
              <img src={g.poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover text-transparent" />
            ) : (
              video && <video src={`${g.url}#t=0.1`} muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
            )}
            {video && hover && (
              <video src={g.preview ?? g.url!} muted loop autoPlay playsInline className="absolute inset-0 h-full w-full object-cover" />
            )}
            {video && (
              /* The play circle in the middle, as on the Constellation and in the mobile app; it steps aside while the preview plays. */
              <span className="absolute inset-0 flex items-center justify-center transition group-hover:opacity-0" aria-hidden="true">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan text-accent-ink max-sm:h-8 max-sm:w-8">
                  <svg width="24" height="24" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" fill="currentColor" />
                  </svg>
                </span>
              </span>
            )}
          </>
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center">
            {busy && <span className="h-7 w-7 animate-spin rounded-full border-2 border-line-strong border-t-accent" />}
            <span className={`text-xs ${busy ? "text-muted" : "text-danger"}`}>{statusLine(g)}</span>
          </span>
        )}
        {busy && g.progress > 0 && (
          <span className="absolute inset-x-0 bottom-0 h-1 bg-black/40">
            <span className="block h-full bg-accent transition-all" style={{ width: `${Math.round(g.progress)}%` }} />
          </span>
        )}
        {/* On the phone wall the tiles carry no words (Patryk 12.11); the full-screen view has them. */}
        <span className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/70 to-transparent max-sm:hidden" aria-hidden="true" />
        <span className="max-sm:hidden absolute left-3 top-3 rounded-md bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white">{tag}</span>
        {/* a restyled photo: the photo it started from, small in the corner, as on the look cards */}
        {from && g.status === "DONE" && (
          <span className="absolute bottom-2 right-2 overflow-hidden rounded-sm border-2 border-white shadow-lg max-sm:bottom-1 max-sm:right-1 max-sm:border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={from.url} alt="" loading="lazy" className="block h-14 w-10 object-cover max-sm:h-8 max-sm:w-6" />
          </span>
        )}
        {caption && !busy && g.status === "DONE" && (
          <span className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3 pt-10 max-sm:hidden ${from ? "pr-16" : ""}`}>
            <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-white">{caption}</span>
          </span>
        )}
      </span>
    </button>
    {actions.length > 0 && (
      // as on Inspiration's cards (ExploreFeed): a dark fade at the bottom with the actions as circles, on hover, above
      // the card's words (Marcin 24.11.2026)
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center gap-2 rounded-b-xl bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3 pb-[68px] pt-16 opacity-0 transition-opacity group-hover/card:opacity-100 focus-within:opacity-100 max-sm:hidden">
        {actions.map((a) => {
          const cls = "pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white transition hover:border-accent hover:text-accent";
          const icon = <a.icon size={22} weight="regular" aria-hidden="true" />;
          return a.download ? (
            <a key={a.label} href={a.href} download aria-label={a.label} title={a.label} className={cls}>
              {icon}
            </a>
          ) : (
            <Link key={a.label} href={a.href} aria-label={a.label} title={a.label} className={cls}>
              {icon}
            </Link>
          );
        })}
      </div>
    )}
    </div>
  );
}

/** "4:5" as a CSS aspect-ratio ("4 / 5"), or null when it is not a w:h pair. */
function ratioOf(aspect: string | null | undefined) {
  const [w, h] = (aspect ?? "").split(":").map(Number);
  return w > 0 && h > 0 ? `${w} / ${h}` : null;
}
