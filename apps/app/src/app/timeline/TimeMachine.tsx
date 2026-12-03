"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, ClockCounterClockwise, Confetti, ImageSquare, MagicWand, Sparkle, TreeEvergreen } from "@phosphor-icons/react/dist/ssr";
import { promoOf } from "@/components/promos";
import { Header } from "@/components/Header";
import { useAccount } from "@/components/useAccount";
import { usePublicPricing } from "@/components/usePublicPricing";
import { OverlayScroll } from "@/components/OverlayScroll";
import { TOUR, TimelineTour, setTourOff, setTourOn, tourState } from "./TimelineTour";
import { NOW_AT } from "@/lib/eras/bands";
import { DotSays, DotSpot, type Tense } from "@/components/TimeDot";
import { type AgeEstimate, estimateAge, startAge } from "@/lib/ageEstimate";
import { exampleUrl } from "@/lib/exampleUrl";
import { applyTone, clearTone } from "@/lib/timeTone";
import SUBJECTS from "@/lib/subjects.json";
import { DEFAULT_FORMAT, FORMATS } from "@/lib/eras/formats";
import { FormatPicker, FormatSheet } from "./FormatPicker";

// The Timeline (design-system/preview.html made real). What is here: the photo slot (the picture stays in the
// browser), the age dial, the era's presets and the timeline: drag with inertia, snap to the nearest era on release,
// arrows step through eras, Home (or a double click / double tap on the timeline) goes back to Now, End to the end of
// time, PageUp to the first painting. While the timeline moves the photo gets a free, rough look of the
// era in CSS. "Develop" (the paid edit, docs/RESEARCH.md §5) works on a dev server only for now (api/dev/develop, Marcin
// 30.11.2026: let me test on my own material): a real edit on deAPI, no account or credits yet.
// One timeline (Marcin, 30.11.2026): the past as it was, the future out past 10^100 years, and among them the futures
// works of fiction dreamed for years that have now passed. A stop that comes from fiction is marked, not put in a lane
// of its own: its tick on the ruler is purple and its name carries a chip with the kind of work and its year (SourceChip).

export type TimelineEra = {
  id: string;
  name: string;
  line: string;
  /** the readout: "36,000 BCE", "2077", "about 26,000", "10^14 years" */
  label: string;
  /** 0 to 1 on the whole track (lib/eras/bands.ts timeToX); "now" is NOW_AT */
  x: number;
  band: string;
  palette: string[];
  /** every block is code: no paid edit needed */
  free: boolean;
  presets: { id: string; name: string; line: string }[];
  /** the campaign effects this stop offers today (lib/eras/campaigns.ts): one at a time, on top of any preset */
  effects?: { id: string; name: string; line: string; season?: string }[];
  /** the never-came lane: the year the work that imagined it was made */
  madeIn?: number;
  /** imagined by a work of fiction (a film, a book, a game, a fair...), not science or the past as it was */
  fiction?: boolean;
  /** the side box (Marcin, 29.11.2026): the context of the time and its look */
  context?: {
    band: string;
    color: string;
    medium: string;
    made: string;
    people: string;
    region: string;
    mood: string;
    about: boolean;
    /** where a vision comes from: the kind of work, its year and a hint (lib/eras/inspired.ts) */
    inspired?: { kind: string; made?: number; hint: string };
    /** example pictures on the sample people (the right-hand panel) */
    /** the medium in one plain line (its recorder's line); `made` holds the specs */
    madeLine?: string;
    examples: { src: string; thumb?: string; who: string; from?: number; age: number; preset: string; note: string }[];
  };
};
type Band = { id: string; name: string; width: number; color: string; side: "past" | "future" };

/** where "now" sits on the track (lib/eras/bands.ts NOW_AT): the past to the left, the future to the right */
const NOW_X = NOW_AT;
/** Now's age presets (Marcin, 03.12.2026): one tap sets the age to show; the dial shows it and can fine-tune it. No
 *  child's age here: the youngest on offer is 20 (the dial still goes down to 5, under the minors' rules). */
const NOW_AGES = [20, 40, 60, 80];
const NOW = {
  context: { band: "Now", color: "#CC3B21", medium: "Today's phone", made: "Many frames merged into one by the phone itself: shadows lifted, everything sharp, skin a little smoothed.", people: "You, today.", region: "", mood: "", about: false, examples: [] },
  id: "now", name: "Now", line: "Your photo as it is. Free.", label: "2026", x: NOW_X, band: "now", palette: [], free: true, presets: [{ id: "as-shot", name: "As shot", line: "Or set an age to show" }, ...NOW_AGES.map((a) => ({ id: `age-${a}`, name: `At ${a}`, line: "Just your age" }))] } satisfies TimelineEra;

// A rough, free look of each band while the timeline moves (the real one is the era's code blocks and the edit).
const BAND_LOOK: Record<string, { filter: string; grain: number }> = {
  prehistory: { filter: "sepia(.85) saturate(1.5) hue-rotate(-15deg) contrast(1.1)", grain: 0.5 },
  ancient: { filter: "sepia(.55) saturate(1.35) contrast(1.05)", grain: 0.4 },
  classical: { filter: "sepia(.6) saturate(1.25) hue-rotate(-10deg)", grain: 0.4 },
  medieval: { filter: "sepia(.5) saturate(1.5) contrast(1.1)", grain: 0.35 },
  renaissance: { filter: "sepia(.35) contrast(1.15) brightness(.95)", grain: 0.3 },
  baroque: { filter: "sepia(.4) contrast(1.35) brightness(.85)", grain: 0.3 },
  dawn: { filter: "grayscale(1) sepia(.25) contrast(1.05)", grain: 0.35 },
  "early-photo": { filter: "grayscale(1) sepia(.6) contrast(1.1)", grain: 0.45 },
  film: { filter: "sepia(.25) saturate(1.2) contrast(1.05)", grain: 0.3 },
  digital: { filter: "saturate(1.15) contrast(1.05)", grain: 0.12 },
  tomorrow: { filter: "saturate(1.35) contrast(1.12) hue-rotate(-12deg)", grain: 0.08 },
  colonial: { filter: "saturate(.8) contrast(1.15) brightness(.92)", grain: 0.15 },
  "star-faring": { filter: "saturate(1.2) hue-rotate(18deg) contrast(1.05)", grain: 0.05 },
  millennia: { filter: "saturate(1.1) hue-rotate(35deg) brightness(.95)", grain: 0.1 },
  "deep-empire": { filter: "sepia(.35) saturate(1.2) contrast(1.15)", grain: 0.2 },
  "deep-earth": { filter: "sepia(.5) hue-rotate(-25deg) saturate(1.6) brightness(.85)", grain: 0.2 },
  "last-stars": { filter: "sepia(.6) hue-rotate(-30deg) saturate(1.8) brightness(.7)", grain: 0.25 },
  dark: { filter: "grayscale(.7) brightness(.55) contrast(1.3)", grain: 0.35 },
  beyond: { filter: "brightness(1.25) sepia(.3) contrast(.9)", grain: 0.1 },
  now: { filter: "none", grain: 0 },
};

/** The context of the chosen time (Marcin, 29.11.2026): the band, how pictures were made, how people looked, the
 *  palette and an example on a sample person. A card in the left margin on wide screens, a sheet on phones. */
/** Where a vision comes from, at a glance (Marcin, 30.11.2026): a glyph per kind of work in a purple chip with its
 *  name and year ("Film, 1982"). Drawn in the app's own line weight (1.5 on a 24 grid). */
const SOURCE: Record<string, { name: string; d: string }> = {
  film: { name: "Film", d: "M4 4h16v16H4zM8 4v16M16 4v16M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4" },
  series: { name: "TV series", d: "M3 7h18v12H3zM8 3l4 4 4-4" },
  anime: { name: "Anime", d: "M3 6h18v13H3zM12 9l1.2 2.3 2.3 1.2-2.3 1.2L12 16l-1.2-2.3-2.3-1.2 2.3-1.2z" },
  book: { name: "Book", d: "M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1V5.5ZM12 6.5V20" },
  game: { name: "Game", d: "M7 8h10a4.5 4.5 0 0 1 4 6.6l-.8 1.6a2 2 0 0 1-3.2.5L15 15H9l-2 1.7a2 2 0 0 1-3.2-.5l-.8-1.6A4.5 4.5 0 0 1 7 8ZM8 10.5v3M6.5 12h3M15.5 11h.01M17.5 13h.01" },
  manga: { name: "Manga", d: "M4 4h16v11H11l-4 4v-4H4zM8 8h8M8 11h5" },
  comic: { name: "Comic", d: "M4 4h16v11H11l-4 4v-4H4zM8 8h8M8 11h5" },
  fair: { name: "World's fair", d: "M12 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM12 4v12M6 10h12M7.8 5.8l8.4 8.4M16.2 5.8l-8.4 8.4M9 21l3-5 3 5M7 21h10" },
  magazine: { name: "Magazine", d: "M5 3h14v18H5zM8 7h8M8 11h8M8 15h5" },
  ad: { name: "Picture card", d: "M3 6h18v12H3zM6.5 10h5M6.5 13h3.5M14.5 9h3v3.5h-3z" },
  belief: { name: "Myth and belief", d: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" },
};

/** The timeline's filter (Marcin, 30.11.2026): the real past and today's science, the imagined (fiction, and myth and
 *  belief with it), or both; and which kinds of imagined works. "Imagined" rather than "fiction" in the copy, so a
 *  faith is never called fiction. */
type Show = "all" | "real" | "imagined";
// each kind has its own quiet color (Marcin, 30.11.2026: a difference, but in the page's palette): muted hues of about
// the same lightness, readable on the dark page in all its tones, none of them the orange accent
const KIND_GROUPS: { id: string; label: string; kinds: string[]; color: string }[] = [
  { id: "film", label: "Films", kinds: ["film"], color: "#C9A86A" },
  { id: "series", label: "TV series", kinds: ["series"], color: "#8DB5A2" },
  { id: "anime", label: "Anime and manga", kinds: ["anime", "manga"], color: "#D196AE" },
  { id: "game", label: "Games", kinds: ["game"], color: "#86A9CC" },
  { id: "book", label: "Books", kinds: ["book"], color: "#A99BD6" },
  { id: "comic", label: "Comics", kinds: ["comic"], color: "#B3C27E" },
  { id: "fair", label: "Fairs and print", kinds: ["fair", "magazine", "ad"], color: "#BFA992" },
  { id: "belief", label: "Myth and belief", kinds: ["belief"], color: "#DCCFA6" },
];
/** A campaign effect's tile wears the campaign's own colors (Marcin, 30.11.2026), the same as its bar and spotlight
 *  (components/promos.ts): Christmas evergreen with cranberry, New Year's Eve midnight navy with gold. Only a stage
 *  campaign has its icon and colors here; an off-stage mod has none (a small "New" instead, a plain sparkle). */
const CAMPAIGN_ICON: Record<string, typeof Confetti> = { "new-year": Confetti, christmas: TreeEvergreen };
const isCampaign = (s?: string): boolean => !!s && !!CAMPAIGN_ICON[s] && !!promoOf(s as never);
const campaignTile = (s: string | undefined, on: boolean): React.CSSProperties | undefined => {
  const c = isCampaign(s) ? promoOf(s as never) : null;
  if (!c) return undefined;
  return {
    background: `linear-gradient(135deg, ${c.dark}, ${c.dark2})`,
    borderColor: on ? c.light : `color-mix(in srgb, ${c.light} 45%, ${c.dark2})`,
    boxShadow: on ? `inset 0 0 0 1px ${c.light}` : "none",
    color: c.ink,
  };
};
const kindColor = (kind?: string) => KIND_GROUPS.find((g) => kind && g.kinds.includes(kind))?.color ?? "#A99BD6";
const groupOf = (kind?: string) => KIND_GROUPS.find((g) => kind && g.kinds.includes(kind))?.id ?? "book";
const Glyph = ({ d, size = 16 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const sourceOf = (era: TimelineEra) => {
  const s = era.context?.inspired;
  if (!era.fiction || !s) return null;
  return { ...(SOURCE[s.kind] ?? SOURCE.book), year: s.made ?? era.madeIn };
};
function SourceChip({ era, className = "", compact = false }: { era: TimelineEra; className?: string; compact?: boolean }) {
  const s = sourceOf(era);
  if (!s) return null;
  return (
    <span
      style={{ color: kindColor(era.context?.inspired?.kind), background: `color-mix(in srgb, ${kindColor(era.context?.inspired?.kind)} 16%, transparent)` }}
      className={`inline-flex shrink-0 items-center gap-1 rounded-full py-0.5 pl-1.5 pr-2 font-sans text-[11px] font-semibold not-italic leading-4 ${className}`}
      title={`Imagined: ${s.name.toLowerCase()}${s.year ? `, ${s.year}` : ""}`}
      aria-label={`Imagined: ${s.name.toLowerCase()}${s.year ? `, ${s.year}` : ""}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={s.d} />
      </svg>
      <span className={compact ? "max-md:hidden" : ""} aria-hidden="true">
        {s.name}
        {s.year ? `, ${s.year}` : ""}
      </span>
    </span>
  );
}

/** A vertical age dial, 5 to 95 in steps of 5, with a scale of values (Marcin, 30.11.2026: the age in the photo on the
 *  left of the photo, empty until the user sets it; the age to show on the right). Drag, tap or the arrow keys. */
const SCALE = [20, 40, 60, 80]; // every twenty years (Marcin, 30.11.2026: a lighter scale; the marker shows the value)
// Corners are concentric (family rule): an inner corner is the outer radius less the gap, written as
// rounded-[max(2px,calc(var(--radius-lg)-gap))] so it follows the time tone's radius shift too.
function AgeDial({ label, title, value, onChange, onClear, tone, mark, note, side, tour }: { tour?: string; label: string; title: string; value: number | null; onChange: (a: number) => void; onClear?: () => void; tone: "ink" | "blue"; mark?: number; note?: string; side: "left" | "right" }) {
  const rail = useRef<HTMLDivElement>(null);
  const ageAt = (ev: React.PointerEvent) => {
    const r = rail.current?.getBoundingClientRect();
    return r ? Math.round(Math.min(95, Math.max(5, 5 + (1 - (ev.clientY - r.top) / r.height) * 90)) / 5) * 5 : null;
  };
  // grabbed by the marker: the marker keeps its offset from the finger, so a press a little off it never makes it hop
  const grab = useRef(0);
  const from = (ev: React.PointerEvent) => {
    const a = ageAt(ev);
    if (a !== null) onChange(Math.min(95, Math.max(5, a + grab.current)));
  };
  // a clearable dial (Marcin, 30.11.2026): a second tap on the set point, without dragging, empties it again
  // only a tap that starts on the set step and barely moves clears it; any drag moves the marker (Marcin, 30.11.2026:
  // dragging felt odd when a press near the marker was taken for a tap and the marker stuck or vanished)
  const tap = useRef<{ clear: boolean; moved: boolean; y: number }>({ clear: false, moved: false, y: 0 });
  const pct = (a: number) => `${((a - 5) / 90) * 100}%`;
  const fill = tone === "blue" ? "bg-cta" : "bg-muted-surface";
  // texts start at the rail and run outward
  // (wide screens; a phone has no room outside the dials, so there they stay centered)
  const out = side === "left" ? "md:self-end md:mr-[20px] md:text-right" : "md:self-start md:ml-[20px] md:text-left";
  return (
    // the dial is 20 px shorter than the photo at each end (Marcin, 30.11.2026: margins above and below), and the label,
    // the value and the note hang outward from the rail (Marcin, 30.11.2026): the left dial opens to the left,
    // the right one to the right
    <div data-tour={tour} className={`flex w-11 shrink-0 select-none flex-col items-center gap-2 ${side === "left" ? "md:-mr-2" : "md:-ml-2"}`} style={{ height: "calc(var(--slot-h) - 40px)" }} title={title}>
      <span className={`flex h-6 w-11 items-end justify-center text-center text-[10px] font-semibold uppercase leading-3 md:h-auto tracking-[.06em] text-muted md:w-auto md:whitespace-nowrap md:tracking-[.08em] ${out}`}>{label}</span>
      <div
        ref={rail}
        role="slider"
        tabIndex={0}
        aria-label={title}
        aria-valuemin={5}
        aria-valuemax={95}
        aria-valuenow={value ?? undefined}
        aria-valuetext={value === null ? "Not set" : String(value)}
        className="relative flex w-11 flex-1 cursor-pointer select-none justify-center touch-none"
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          const a = ageAt(e);
          const onMarker = (e.target as HTMLElement).dataset.grab !== undefined && value !== null && a !== null;
          grab.current = onMarker ? value - a : 0;
          tap.current = { clear: !!onClear && value !== null && (onMarker || a === value), moved: false, y: e.clientY };
          if (!tap.current.clear) from(e);
        }}
        onPointerMove={(e) => {
          if (!e.buttons) return;
          if (!tap.current.moved && Math.abs(e.clientY - tap.current.y) < 4) return;
          tap.current.moved = true;
          from(e);
        }}
        onPointerUp={() => {
          if (tap.current.clear && !tap.current.moved) onClear?.();
          tap.current = { clear: false, moved: false, y: 0 };
          grab.current = 0;
        }}
        onKeyDown={(e) => {
          if (onClear && (e.key === "Delete" || e.key === "Backspace")) {
            onClear();
            e.preventDefault();
            return;
          }
          const v = value ?? mark ?? 30;
          if (e.key === "ArrowUp") onChange(value === null ? v : Math.min(95, v + 5));
          else if (e.key === "ArrowDown") onChange(value === null ? v : Math.max(5, v - 5));
          else return;
          e.preventDefault();
        }}
      >
        <span className="absolute inset-y-0 w-1 rounded-full bg-line" />
        {/* the scale: a notch and a number every ten years, the numbers on the side away from the photo */}
        {SCALE.map((a) => (
          <span key={a} className="pointer-events-none absolute left-1/2 translate-y-1/2" style={{ bottom: pct(a) }}>
            {/* the notch runs outward from the rail, like the texts (Marcin, 30.11.2026) */}
            <span className={`absolute h-px w-2.5 bg-muted-surface ${side === "left" ? "right-0.5" : "left-0.5"}`} />
            <span className={`absolute -translate-y-1/2 font-mono text-[9px] leading-none text-muted ${side === "left" ? "right-4" : "left-4"}`}>{a}</span>
          </span>
        ))}
        {value !== null && <span className={`absolute bottom-0 w-1 rounded-full ${fill}`} style={{ height: pct(value) }} />}
        {/* our estimate: a notch as long as the scale's, thicker and in ink, so it never runs into the numbers (Marcin, 30.11.2026) */}
        {mark !== undefined && (
          <span className="pointer-events-none absolute left-1/2 translate-y-1/2" style={{ bottom: pct(mark) }} title={`Our estimate: about ${mark}`}>
            <span className={`absolute h-0.5 w-2.5 -translate-y-1/2 rounded-full bg-ink ${side === "left" ? "right-0.5" : "left-0.5"}`} />
          </span>
        )}
        {/* the marker: a pentagon arrow outside the rail, pointing at it, the value inside (Marcin, 30.11.2026); none
            while the dial is empty (the breathing "tap here" hint was taken out the same day) */}
        {value !== null && (
          <span className="pointer-events-none absolute left-1/2 translate-y-1/2" style={{ bottom: pct(value) }}>
            {/* the marker is a handle too (Marcin, 30.11.2026: grabbing the number did nothing, it hangs outside the
                rail): a 44 px grab area around it, inside the slider, so its presses reach the rail's own handlers */}
            <span aria-hidden="true" data-grab="" className={`pointer-events-auto absolute h-11 w-9 -translate-y-1/2 cursor-grab touch-none active:cursor-grabbing ${side === "left" ? "-right-0.5" : "-left-0.5"}`} />
            <span
              className={`pointer-events-none absolute flex h-5 w-8 -translate-y-1/2 items-center font-mono text-[10px] font-semibold tabular-nums ${side === "left" ? "right-0.5 justify-start pl-1" : "left-0.5 justify-end pr-1"}`}
              style={{
                clipPath: side === "left" ? "polygon(0 0, 70% 0, 100% 50%, 70% 100%, 0 100%)" : "polygon(30% 0, 100% 0, 100% 100%, 30% 100%, 0 50%)",
                background: tone === "blue" ? "var(--color-cta)" : "var(--color-ink)",
                color: tone === "blue" ? "var(--color-accent-ink)" : "var(--color-bg)",
              }}
            >
              {value}
            </span>
          </span>
        )}
      </div>
      {/* one fixed line under the rail (the value itself lives in the marker): the note, or nothing. Its height never
          changes, so the rail never jumps (Marcin, 30.11.2026) */}
      <span className={`-mt-0.5 h-3 whitespace-nowrap text-[10px] leading-3 text-muted ${out}`}>{note ?? ""}</span>
    </div>
  );
}

/** The webcam on a computer (Marcin, 30.11.2026: a Camera button). The picture stays in the browser like any photo. */
function WebcamDialog({ onPhoto, onClose, onGallery }: { onPhoto: (f: File) => void; onClose: () => void; onGallery: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let stream: MediaStream | null = null;
    let off = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1600 } }, audio: false })
      .then((s) => {
        if (off) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (video.current) video.current.srcObject = s;
      })
      .catch(() => setError("The camera is off or not allowed. You can pick a photo from the gallery instead."));
    if (!navigator.mediaDevices) setError("This browser has no camera access. You can pick a photo from the gallery instead.");
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      off = true;
      stream?.getTracks().forEach((t) => t.stop());
      window.removeEventListener("keydown", esc);
    };
  }, [onClose]);
  const take = () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    // a 4:5 crop from the middle, mirrored as the preview was
    const h = v.videoHeight;
    const w = Math.min(v.videoWidth, Math.round(h * 0.8));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    g.translate(w, 0);
    g.scale(-1, 1);
    g.drawImage(v, (v.videoWidth - w) / 2, 0, w, h, 0, 0, w, h);
    c.toBlob((b) => b && onPhoto(new File([b], "camera.jpg", { type: "image/jpeg" })), "image/jpeg", 0.92);
  };
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="Take a photo">
      <div className="w-full max-w-[420px] rounded-xl bg-raised p-3">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-black">
          {error ? (
            <p className="flex h-full items-center justify-center px-6 text-center text-sm text-muted">{error}</p>
          ) : (
            <video ref={video} autoPlay playsInline muted className="h-full w-full -scale-x-100 object-cover" />
          )}
        </div>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={onClose} className="inline-flex h-12 flex-1 items-center justify-center rounded-lg border-[1.5px] border-line-strong text-[14px] font-semibold text-ink">
            Cancel
          </button>
          {error ? (
            <button type="button" onClick={onGallery} className="inline-flex h-12 flex-1 items-center justify-center rounded-lg border-[1.5px] border-cta bg-cta text-[14px] font-semibold text-accent-ink">
              Gallery
            </button>
          ) : (
            <button type="button" onClick={take} autoFocus className="inline-flex h-12 flex-1 items-center justify-center rounded-lg border-[1.5px] border-cta bg-cta text-[14px] font-semibold text-accent-ink">
              Take photo
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** "10^14 years" and "10^10^56 years" with real raised exponents (Marcin, 30.11.2026) */
function Year({ label }: { label: string }) {
  const m = /^(.*?)10\^(10\^)?([\d.]+)(.*)$/.exec(label);
  if (!m) return <>{label}</>;
  const [, pre, nested, exp, rest] = m;
  return (
    <>
      {pre}10
      <sup className="text-[0.55em]">{nested ? <>10<sup className="text-[0.8em]">{exp}</sup></> : exp}</sup>
      {rest}
    </>
  );
}

/** Whether a scrolling box has more below: the fade at its foot shows only then (Marcin, 30.11.2026: the right panel
 *  faded out even when nothing scrolled). Follows scrolling, resizing and new content. */
function EraContext({ era, onClose, bare, onTour }: { era: TimelineEra; onClose?: () => void; bare?: boolean; onTour?: () => void }) {
  const c = era.context;
  if (!c) return null;
  return (
    <div className="flex flex-col gap-3 text-left">
      <div className="flex items-center justify-between gap-2">
        {/* the era's name over a line in its color (Marcin, 30.11.2026: no dot beside it) */}
        <span className="inline-flex items-center rounded-t-sm border-b-[1.5px] px-2 py-1 text-[11px] font-semibold uppercase tracking-[.06em]" style={{ borderColor: c.color }}>
          {c.band}
        </span>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close" title="Close" className="-mr-1 inline-flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        )}
      </div>
      {/* on wide screens the caption over the photo already shows the name, the year and the source (Marcin,
          30.11.2026: no repeats on the desktop page), so the card starts with what is new */}
      {bare ? (
        c.region && <p className="font-mono text-[12px] text-muted">{c.region}</p>
      ) : (
        <div>
          <h2 className="font-display text-[24px] italic leading-[1.15]">{era.name}</h2>
          <SourceChip era={era} className="mt-1.5" />
          <p className="mt-1 font-mono text-[12px] text-muted">
            <Year label={era.label} />
            {era.madeIn !== undefined ? `, imagined in ${era.madeIn}` : ""}
            {c.region ? `. ${c.region}` : ""}
          </p>
        </div>
      )}
      {c.inspired && (
        <section>
          <h3 className="text-[11px] font-semibold uppercase tracking-[.06em] text-muted">Where it comes from</h3>
          <p className="mt-1 text-[13px] leading-[1.45]">
            {c.inspired.hint}
          </p>
        </section>
      )}
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-[.06em] text-muted">How pictures were made</h3>
        {/* one plain line first, the specs on request (Marcin, 30.11.2026: no wall of numbers) */}
        <p className="mt-1 text-[13px] leading-[1.45]">
          <b className="font-semibold">{c.medium}.</b> {c.madeLine ? `${c.madeLine[0].toUpperCase()}${c.madeLine.slice(1)}.` : c.made}
        </p>
        {c.madeLine && c.made && (
          <details className="group mt-1 text-[12px] leading-[1.45] text-muted">
            <summary className="cursor-pointer list-none font-semibold text-ink/80 underline decoration-1 underline-offset-2 [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">More</span>
              <span className="hidden group-open:inline">Less</span>
            </summary>
            <p className="mt-1">{c.made}</p>
          </details>
        )}
      </section>
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-[.06em] text-muted">How people looked</h3>
        <p className="mt-1 text-[13px] leading-[1.45]">{c.people}</p>
      </section>
      {/* Now's own trick (Marcin, 30.11.2026: the aging and de-aging said nowhere that it is there) */}
      {era.id === "now" && (
        <section>
          <h3 className="text-[11px] font-semibold uppercase tracking-[.06em] text-muted">Older or younger</h3>
          <p className="mt-1 text-[13px] leading-[1.45]">
            Set the age to show, beside your photo, and develop: only your age changes. The camera, the light and your clothes stay as they are.
          </p>
        </section>
      )}
      {(c.mood || c.about) && (
        <p className="text-[12px] text-muted">
          {c.mood ? `Mood: ${c.mood}.` : ""} {c.about ? "The date is approximate: the work places it only roughly." : ""}
        </p>
      )}
      {onTour && (
        <button type="button" onClick={onTour} className="self-start text-[12px] font-semibold text-muted underline decoration-1 underline-offset-2 hover:text-ink pointer-coarse:min-h-11">
          Take the tour
        </button>
      )}
    </div>
  );
}

/** The era's examples on the sample people (Marcin, 29.11.2026: context on one side, examples on the other). */
type DevNav = { prev: () => void; next: () => void; at: number; total: number };

function EraExamples({ era, presetId }: { era: TimelineEra; dev?: DevNav | null; presetId?: string }) {
  const list = era.context?.examples ?? [];
  // an example opened large in an overlay (Marcin, 30.11.2026); arrows step through this era's examples
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => setOpen(null), [era.id]);
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      else if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % list.length));
      else if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + list.length) % list.length));
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [open, list.length]);
  const shown = open !== null ? list[open] : null;
  // the chosen preset's example is marked and scrolled into view (Marcin, 30.11.2026: presets and examples together)
  const refs = useRef<(HTMLElement | null)[]>([]);
  const linked = list.findIndex((x) => x.preset === presetId);
  useEffect(() => {
    // scroll the card that holds the list, so the whole example (picture and caption) sits clear of the faded edge
    const el = linked >= 0 ? refs.current[linked] : null;
    const box = el?.closest<HTMLElement>("[data-examples-scroll]");
    if (!el || !box) return;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const pad = 16, fade = 32;
    let dy = 0;
    if (r.top < b.top + pad) dy = r.top - b.top - pad;
    else if (r.bottom > b.bottom - fade) dy = Math.min(r.top - b.top - pad, r.bottom - b.bottom + fade);
    if (dy) box.scrollBy({ top: dy, behavior: "smooth" });
  }, [linked, era.id]);
  return (
    <div className="flex flex-col gap-3 text-left">
      {/* no header row (Marcin, 30.11.2026): the examples start at the top; the dev stepper stays on the [ and ] keys */}
      {list.length === 0 ? (
        <p className="text-[13px] leading-[1.45] text-muted">
          {era.id === "now" ? "Pick a time on the timeline, or an age to show, to see it on our sample people." : `No example of ${era.name.toLowerCase()} yet. Try it on the sample man or woman under the photo.`}
        </p>
      ) : (
        list.map((x, i) => (
          <figure key={x.src} ref={(el) => { refs.current[i] = el; }}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open ${era.name} on ${x.who} large`} className="block w-full cursor-zoom-in">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={exampleUrl(x.src)} alt={`${era.name} on ${x.who}`} className={`aspect-[3/4] w-full rounded-[max(2px,calc(var(--radius-lg)-16px))] object-cover outline outline-2 outline-offset-2 transition-[filter] hover:brightness-105 ${i === linked ? "outline-cta" : "outline-transparent"}`} />
            </button>
            <figcaption className={`mt-1 text-[11px] ${i === linked ? "font-semibold text-cta" : "text-muted"}`}>
              {era.id === "now" && x.from !== undefined ? `${x.who}, ${x.from}, shown at ${x.age}` : `${x.who}, age ${x.age}`}
              {x.note && process.env.NODE_ENV === "development" ? `, ${x.note}` : ""}
            </figcaption>
          </figure>
        ))
      )}
      {/* rendered into body: inside the side panel its stacking context left the header on top */}
      {shown && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" role="dialog" aria-modal="true" aria-label={`${era.name}, large`}>
          <button type="button" aria-label="Close" className="absolute inset-0 cursor-zoom-out" onClick={() => setOpen(null)} />
          <figure className="relative flex max-h-full flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={exampleUrl(shown.src)} alt={`${era.name} on ${shown.who}`} className="max-h-[calc(100dvh-96px)] w-auto max-w-[min(92vw,900px)] rounded-sm object-contain shadow-2xl" />
            <figcaption className="mt-3 text-center text-[13px] text-white/85">
              <span className="font-display text-[18px] italic text-white">{era.name}</span>
              <span className="font-mono">, {era.label}, </span>
              {era.id === "now" && shown.from !== undefined ? `${shown.who}, ${shown.from}, shown at ${shown.age}` : `${shown.who}, age ${shown.age}`}
              {shown.note && process.env.NODE_ENV === "development" ? `, ${shown.note}` : ""}
              {list.length > 1 ? <span className="whitespace-nowrap font-mono"> ({open! + 1} / {list.length})</span> : null}
            </figcaption>
          </figure>
          <button type="button" onClick={() => setOpen(null)} aria-label="Close" title="Close (Esc)" className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          {list.length > 1 && (
            <>
              <button type="button" onClick={() => setOpen((i) => (i! - 1 + list.length) % list.length)} aria-label="Previous example" className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
              <button type="button" onClick={() => setOpen((i) => (i! + 1) % list.length)} aria-label="Next example" className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
              </button>
            </>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}

export function TimeMachine({ eras, neverCame, bands, nowExamples = [] }: { eras: TimelineEra[]; neverCame: TimelineEra[]; bands: Band[]; nowExamples?: NonNullable<TimelineEra["context"]>["examples"] }) {
  const { me, guest } = useAccount();
  // the price of one picture on the Develop tile (Marcin, 30.11.2026), from the public prices, never typed here
  const pricing = usePublicPricing();
  // phones (Marcin, 30.11.2026): the context and the examples wait in drawers at the sides, opened by their buttons or
  // by a horizontal swipe over the photo (never from the screen edge, where the browser's back gesture lives)
  const [drawer, setDrawer] = useState<null | "about" | "examples">(null);
  useEffect(() => {
    if (!drawer) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [drawer]);
  // focus moves into an opened drawer and back to where it was when it closes (review 30.11.2026)
  const drawerFrom = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (drawer) {
      drawerFrom.current = document.activeElement as HTMLElement | null;
      document.querySelector<HTMLElement>(`#drawer-${drawer} button`)?.focus();
    } else drawerFrom.current?.focus?.();
  }, [drawer]);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onSwipeStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    // the dials and the timeline have their own drags; the outer 24 px belong to the browser
    if ((e.target as HTMLElement).closest("[role=slider], [data-noswipe]") || t.clientX < 24 || t.clientX > window.innerWidth - 24) swipe.current = null;
    else swipe.current = { x: t.clientX, y: t.clientY };
  };
  const onSwipeEnd = (e: React.TouchEvent) => {
    const s0 = swipe.current;
    swipe.current = null;
    if (!s0 || window.innerWidth >= 1024) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s0.x;
    const dy = t.clientY - s0.y;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    if (drawer) setDrawer(null);
    else setDrawer(dx > 0 ? "about" : "examples");
  };
  // one timeline: the futures that never came stand among the past (Marcin, 30.11.2026). Stops of the same year (four
  // visions of 2000) are spread a hair apart, so every one has its own tick and can be reached by dragging.
  // the filter: remembered in this browser only (a convenience; the page works without storage)
  const [scope, setScope] = useState<Show>("all");
  const showReal = scope !== "imagined";
  const showImagined = scope !== "real";
  // both rows off is no timeline: the last row shown stays on (its checkbox says so)
  const setRows = (real: boolean, imagined: boolean) => (real || imagined) && setScope(real && imagined ? "all" : real ? "real" : "imagined");
  // every kind of imagined work shows (Marcin, 30.11.2026: no picking the kinds on the timeline)
  const kinds = KIND_GROUPS.map((g) => g.id);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("tg-filter") ?? "null") as { show?: Show; kinds?: string[] } | null;
      if (saved?.show) setScope(saved.show);
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("tg-filter", JSON.stringify({ show: scope }));
    } catch {}
  }, [scope]);
  const stops = useMemo(() => {
    const shown = (e: TimelineEra) => (e.fiction ? scope !== "real" && kinds.includes(groupOf(e.context?.inspired?.kind)) : scope !== "imagined");
    const all: TimelineEra[] = [...eras, ...neverCame].filter(shown).sort((a, b) => a.x - b.x);
    // stops closer than GAP form a cluster, laid out GAP apart around the cluster's middle (review 30.11.2026: pushing
    // each one right drifted a dense run by a decade), and kept on their own side of Now
    const GAP = 0.0011;
    for (let i = 0; i < all.length; ) {
      let j = i;
      while (j + 1 < all.length && all[j + 1].x - all[j].x < GAP) j++;
      if (j > i) {
        const mid = (all[i].x + all[j].x) / 2;
        let start = mid - ((j - i) * GAP) / 2;
        const past = all[i].x < NOW_X;
        if (past) start = Math.min(start, NOW_X - GAP / 2 - (j - i) * GAP);
        else start = Math.max(start, NOW_X + GAP / 2);
        for (let k = i; k <= j; k++) all[k] = { ...all[k], x: start + (k - i) * GAP };
      }
      i = j + 1;
    }
    return [...all, NOW as TimelineEra].sort((a, b) => a.x - b.x);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eras, neverCame, scope]);
  const [era, setEra] = useState<TimelineEra>(NOW);
  // the current stop's id outside React's state, so the drag can compare without a state updater (review 30.11.2026)
  const eraIdRef = useRef<string>(NOW.id);
  // the ruler's "drag me" sway stops for good once the timeline is touched or stepped with the keys
  const [rulerTouched, setRulerTouched] = useState(false);
  useEffect(() => {
    if (era.id !== NOW.id) setRulerTouched(true);
  }, [era.id]);
  // screen readers hear the stop once it settles, not every stop the drag passes
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setAnnounced(`${era.label}, ${era.name}`), 600);
    return () => clearTimeout(t);
  }, [era]);
  const [preset, setPreset] = useState(0);
  // a preset picked by hand lights the phone's Examples button in the accent, which then fades (Marcin, 03.12.2026: on
  // a phone the examples hide behind that button, so switching looks points at it); a new value restarts it
  const [exHint, setExHint] = useState(0);
  // the first preset picked in this browser: the dot says where the examples are, under the phone's Examples button
  // (Marcin, 03.12.2026); once said, never again
  const [exTip, setExTip] = useState(false);
  useEffect(() => {
    if (!exTip) return;
    const t = setTimeout(() => setExTip(false), 7000);
    return () => clearTimeout(t);
  }, [exTip]);
  const firstPick = () => {
    try {
      if (localStorage.getItem("tg-ex-tip")) return;
      localStorage.setItem("tg-ex-tip", "1");
    } catch {
      return;
    }
    setExTip(true);
  };
  // the campaign effect switched on (Marcin, 01.12.2026: a campaign is an effect on top of any preset): it stays on
  // while the timeline moves, and works on every stop that offers it today (never at Now, never on NO_EFFECTS stops)
  const [fx, setFx] = useState<string | null>(null);
  // the age to show ("Then"): empty means the age in the photo, no change (Marcin, 30.11.2026: both dials work alike)
  const [age, setAge] = useState<number | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  // the picture's shape, for where it will be posted (Marcin, 30.11.2026); remembered on this device only
  const [format, setFormatState] = useState(DEFAULT_FORMAT);
  useEffect(() => {
    try {
      const v = localStorage.getItem("tg-format");
      if (v && FORMATS.some((f) => f.id === v)) setFormatState(v);
    } catch {}
  }, []);
  const setFormat = (id: string) => {
    setFormatState(id);
    try {
      localStorage.setItem("tg-format", id);
    } catch {}
  };

  // ── the timeline: the track is wider than the screen and slides under a fixed playhead ──
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pos = useRef(NOW_X);
  const [trackW, setTrackW] = useState(2400);
  const raf = useRef(0);

  const nearest = useCallback(
    (p: number) => stops.reduce((best, s) => (Math.abs(s.x - p) < Math.abs(best.x - p) ? s : best), stops[0]),
    [stops],
  );
  // the width is read from a ref: an animation started before the track was measured must still land in the right place
  const trackWRef = useRef(trackW);
  trackWRef.current = trackW;
  // haptics (Marcin, 30.11.2026): a short tick each time a stop's mark crosses the playhead, on drag, fling and snap
  // alike. Android only: iOS Safari has no navigator.vibrate. Throttled so a fast fling buzzes, not drones.
  const stopsRef = useRef(stops);
  stopsRef.current = stops;
  const lastPos = useRef<number | null>(null);
  const lastBuzz = useRef(0);
  const place = useCallback(() => {
    const p = pos.current;
    const prev = lastPos.current;
    lastPos.current = p;
    // only once the person has touched the page: a glide from a ?stop= link would only log "blocked" warnings
    if (prev !== null && prev !== p && typeof navigator !== "undefined" && "vibrate" in navigator && navigator.userActivation?.hasBeenActive !== false) {
      const lo = Math.min(prev, p);
      const hi = Math.max(prev, p);
      const now = performance.now();
      if (now - lastBuzz.current > 40 && stopsRef.current.some((s) => s.x > lo && s.x <= hi)) {
        lastBuzz.current = now;
        navigator.vibrate?.(6);
      }
    }
    const w = box.current?.clientWidth ?? 0;
    if (track.current) track.current.style.transform = `translateX(${w / 2 - pos.current * trackWRef.current}px)`;
    // the page's tones follow the time under the playhead (lib/timeTone.ts)
    applyTone(pos.current);
  }, []);
  const show = useCallback(
    (p: number) => {
      const s = nearest(p);
      if (s.id === eraIdRef.current) return;
      eraIdRef.current = s.id;
      setPreset(0);
      setEra(s);
    },
    [nearest],
  );
  const snapTo = useCallback(
    (x: number) => {
      cancelAnimationFrame(raf.current);
      const from = pos.current;
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 220);
        pos.current = from + (x - from) * (1 - (1 - k) ** 3);
        place();
        if (k < 1) raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    },
    [place],
  );

  useEffect(() => {
    const size = () => setTrackW(Math.max(3200, (box.current?.clientWidth ?? 800) * 5));
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);
  useEffect(place, [place, trackW]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => clearTone, []);
  // a deep link from a campaign (?stop=<era>&preset=<preset>, Marcin 30.11.2026): open on that stop with that preset
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    // ?age=70: the age to show, from a page about older and younger (the Now stop page, 30.11.2026)
    const a = Number(q.get("age"));
    if (a >= 5 && a <= 95) setAge(Math.round(a / 5) * 5);
    const s = stops.find((x) => x.id === q.get("stop"));
    if (!s) {
      if (q.has("age")) {
        q.delete("age");
        history.replaceState(history.state, "", `${location.pathname}${q.toString() ? `?${q}` : ""}${location.hash}`);
      }
      return;
    }
    goTo(s);
    const i = s.presets.findIndex((p) => p.id === q.get("preset"));
    if (i >= 0) setTimeout(() => setPreset(i), 0);
    // ?fx=christmas: the campaign's effect on (the promo bar, the bell, the spotlight)
    const f = q.get("fx");
    if (f && s.effects?.some((e) => e.id === f)) setFx(f);
    setRulerTouched(true);
    // a way in, used once (Marcin, 30.11.2026: "it jumps straight to 2000"): left in the address, every reload, and on a
    // dev server every hot reload, sent the timeline back to the linked stop. The address goes back to plain /timeline.
    q.delete("stop");
    q.delete("preset");
    q.delete("fx");
    q.delete("age");
    const rest = q.toString();
    history.replaceState(history.state, "", `${location.pathname}${rest ? `?${rest}` : ""}${location.hash}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // go straight to a stop (keys, the double tap): no lookup by position, so two stops in the same year stay apart
  const goTo = (s: TimelineEra) => {
    if (s.id !== eraIdRef.current) setPreset(0);
    eraIdRef.current = s.id;
    setEra(s);
    snapTo(s.x);
  };
  // the filter took the current stop away: land on the nearest one still shown
  useEffect(() => {
    if (stops.some((s) => s.id === era.id)) return;
    const s = nearest(pos.current);
    setEra(s);
    setPreset(0);
    snapTo(s.x);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stops]);

  // development only: the stops of this lane that have ready examples, to step through them (arrows, [ and ])
  const DEV = process.env.NODE_ENV === "development";
  const withExamples = useMemo(() => stops.filter((x) => (x.context?.examples.length ?? 0) > 0), [stops]);
  const stepExample = (dir: 1 | -1) => {
    if (!withExamples.length) return;
    const i = withExamples.findIndex((x) => x.id === era.id);
    const next =
      i >= 0
        ? withExamples[(i + dir + withExamples.length) % withExamples.length]
        : dir > 0
          ? (withExamples.find((x) => x.x > era.x) ?? withExamples[0])
          : ([...withExamples].reverse().find((x) => x.x < era.x) ?? withExamples[withExamples.length - 1]);
    goTo(next);
  };
  const devNav: DevNav | null = DEV
    ? { prev: () => stepExample(-1), next: () => stepExample(1), at: withExamples.findIndex((x) => x.id === era.id) + 1, total: withExamples.length }
    : null;
  useEffect(() => {
    if (!DEV) return;
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "]") stepExample(1);
      else if (e.key === "[") stepExample(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const drag = useRef({ on: false, startX: 0, startPos: 0, lastX: 0, lastT: 0, v: 0 });
  // Marcin, 29.11.2026: a double click (a double tap on a phone) anywhere on the timeline goes back to today. Counted
  // from the pointer itself: a touch screen with dragging on does not send dblclick reliably.
  const lastTap = useRef({ t: 0, x: 0 });
  const onDown = (ev: React.PointerEvent) => {
    setRulerTouched(true);
    const t = performance.now();
    // a double tap is two taps, not two quick drags: only a gesture that hardly moved counts as the first tap (onUp)
    const double = t - lastTap.current.t < 320 && Math.abs(ev.clientX - lastTap.current.x) < 24;
    lastTap.current = { t: 0, x: ev.clientX };
    if (double) {
      drag.current.on = false;
      goTo(NOW);
      return;
    }
    cancelAnimationFrame(raf.current);
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    drag.current = { on: true, startX: ev.clientX, startPos: pos.current, lastX: ev.clientX, lastT: performance.now(), v: 0 };
  };
  const onMove = (ev: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    const now = performance.now();
    // the fling's speed, smoothed over the last moves: one sample from two events a millisecond apart threw the
    // timeline decades away (Marcin, 30.11.2026: "the timeline jumps by itself")
    const dt = now - d.lastT;
    if (dt > 0) {
      const v = (ev.clientX - d.lastX) / Math.max(8, dt);
      d.v = dt > 100 ? v : d.v * 0.6 + v * 0.4;
    }
    d.lastX = ev.clientX;
    d.lastT = now;
    pos.current = Math.min(1, Math.max(0, d.startPos - (ev.clientX - d.startX) / trackW));
    place();
    show(pos.current);
  };
  const onUp = () => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    // a tap (hardly moved): it may be the first half of a double tap back to Now
    if (Math.abs(d.lastX - d.startX) < 6) lastTap.current = { t: performance.now(), x: d.startX };
    // held still before letting go: no fling at all; otherwise at most 2.5 px/ms (about 650 px of glide)
    if (performance.now() - d.lastT > 80) d.v = 0;
    d.v = Math.max(-2.5, Math.min(2.5, d.v));
    const glide = () => {
      d.v *= 0.94;
      pos.current = Math.min(1, Math.max(0, pos.current - (d.v * 16) / trackW));
      place();
      show(pos.current);
      if (Math.abs(d.v) > 0.02) raf.current = requestAnimationFrame(glide);
      else snapTo(nearest(pos.current).x);
    };
    raf.current = requestAnimationFrame(glide);
  };
  // ── the moves along the timeline: the box at the ruler's right end, the keys and their hints use the same ones ──
  const stopAt = stops.findIndex((x) => x.id === era.id);
  const stopBefore = stopAt > 0 ? stops[stopAt - 1] : undefined;
  const stopAfter = stopAt >= 0 && stopAt < stops.length - 1 ? stops[stopAt + 1] : undefined;
  // the eras (the bands) in the order the timeline meets them; a jump lands on an era's first stop
  const bandOrder: string[] = [];
  for (const x of stops) if (!bandOrder.includes(x.band)) bandOrder.push(x.band);
  const bandAt = bandOrder.indexOf(era.band);
  const eraBefore = bandAt > 0 ? stops.find((x) => x.band === bandOrder[bandAt - 1]) : undefined;
  const eraAfter = bandAt >= 0 && bandAt < bandOrder.length - 1 ? stops.find((x) => x.band === bandOrder[bandAt + 1]) : undefined;
  const bandName = (x?: TimelineEra) => (x ? (bands.find((b) => b.id === x.band)?.name ?? x.context?.band ?? "") : "");
  // The shortcuts (Marcin, 30.11.2026), anywhere on the page: Left and Right a stop, Shift with them an era, Home back
  // to Now. Not while typing, while a dial (its own arrows) or a menu or dialog has the keys, or with Cmd, Ctrl or Alt.
  const onKey = (ev: KeyboardEvent | React.KeyboardEvent) => {
    if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const t = ev.target as HTMLElement | null;
    if (t?.closest("input, textarea, select, [contenteditable=true], [role=radiogroup]")) return;
    if (t?.closest("[role=slider]") && !t.closest("[data-tour=ruler]")) return;
    if (document.querySelector('[aria-expanded="true"], [aria-modal="true"]:not([inert])')) return;
    let next: TimelineEra | undefined;
    if (ev.key === "ArrowLeft") next = ev.shiftKey ? eraBefore : stopBefore;
    else if (ev.key === "ArrowRight") next = ev.shiftKey ? eraAfter : stopAfter;
    else if (ev.key === "Home") next = NOW;
    if (!next) return;
    ev.preventDefault();
    goTo(next);
  };
  const keyRef = useRef(onKey);
  keyRef.current = onKey;
  useEffect(() => {
    const k = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  // ── the photo (stays in the browser) ──
  const file = useRef<HTMLInputElement>(null);
  // the preset row's room between the side cards: the accordion folds only when the open tiles would not fit
  const presetRow = useRef<HTMLDivElement>(null);
  const [rowW, setRowW] = useState(0);
  useEffect(() => {
    const el = presetRow.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRowW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const cameraFile = useRef<HTMLInputElement>(null);
  // Camera: a phone opens its camera app (capture); a computer gets a webcam dialog (getUserMedia)
  const [webcam, setWebcam] = useState(false);
  // what Develop waits for, lit while the pointer is on the waiting Develop tile: the photo buttons, or the timeline
  const [needHint, setNeedHint] = useState(false);
  const [rulerHint, setRulerHint] = useState(0);
  const openCamera = () => {
    if (window.matchMedia("(pointer: coarse)").matches) cameraFile.current?.click();
    else setWebcam(true);
  };
  const [sample, setSample] = useState<string | null>(null);
  // our estimate of the age in the photo (lib/ageEstimate.ts, in the browser): it fills the "In photo" dial, and when the
  // user's age is far from it, the edit starts from the estimate (Marcin, 30.11.2026)
  const [estimate, setEstimate] = useState<AgeEstimate | null>(null);
  const [estimating, setEstimating] = useState(false);
  // the dot's guess (Marcin, 03.12.2026): when our estimate of a photo of your own comes back, the dot says it in the
  // slot for a few seconds, squashing "hmm" (docs/RESEARCH.md: "I'd guess about 30. Am I close?")
  const [guess, setGuess] = useState<number | null>(null);
  useEffect(() => {
    if (guess === null) return;
    const t = setTimeout(() => setGuess(null), 4500);
    return () => clearTimeout(t);
  }, [guess]);
  const estimateTicket = useRef(0);
  const pick = (f: File | undefined) => {
    if (!f || !f.type.startsWith("image/")) return;
    setSample(null);
    const url = URL.createObjectURL(f);
    setPhoto((old) => {
      if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
      return url;
    });
    setEstimate(null);
    setGuess(null);
    setPhotoAge(null);
    setEstimating(true);
    const ticket = ++estimateTicket.current;
    estimateAge(url)
      .then((est) => {
        // a newer photo or a sample took the slot while this one was read: drop the stale answer
        if (ticket !== estimateTicket.current) return;
        setEstimate(est);
        if (est.faces) setGuess(est.age);
        // both dials stay empty for the user to set: nothing ages until "Then" is set
      })
      .catch(() => ticket === estimateTicket.current && setEstimate(null))
      .finally(() => ticket === estimateTicket.current && setEstimating(false));
  };
  const clearPhoto = () => {
    estimateTicket.current++;
    setPhoto((old) => {
      if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
      return null;
    });
    setSample(null);
    setEstimate(null);
    setEstimating(false);
    setPhotoAge(null);
    setDevError(null);
  };
  // the two invented sample people (examples/subjects, Marcin 29.11.2026): try the timeline without a photo of your own
  const trySample = (id: string) => {
    setSample(id);
    estimateTicket.current++;
    setEstimating(false);
    // a sample person's age is known (lib/subjects.json): it stands in for the estimate
    const age = SUBJECTS.find((x) => x.id === id)?.age ?? 30;
    setEstimate({ age, faces: 1 });
    setGuess(null);
    setPhotoAge(null);
    setPhoto((old) => {
      if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
      return exampleUrl(`/examples/subjects/${id}.jpg`);
    });
  };

  // ── Develop, development only: the photo through today's prompt for this era and preset (api/dev/develop) ──
  // the age in the photo as the user sets it (empty until then); without it the edit starts from our estimate, and the
  // sample people are about thirty
  const [photoAge, setPhotoAge] = useState<number | null>(null);
  const [results, setResults] = useState<Record<string, string>>({});
  const [developing, setDeveloping] = useState<string | null>(null);
  const [devError, setDevError] = useState<string | null>(null);
  // the dot's "done" moment after a picture comes back (Marcin, 03.12.2026): a short line, then it goes home to the axis
  const [devDone, setDevDone] = useState<string | null>(null);
  useEffect(() => {
    if (!devDone) return;
    const t = setTimeout(() => setDevDone(null), 3200);
    return () => clearTimeout(t);
  }, [devDone]);
  const [before, setBefore] = useState(false);
  // at Now every preset is an age on the dial: the edit itself is "as shot" with the age changed
  const presetId = era.id === "now" ? "as-shot" : (era.presets[preset]?.id ?? "");
  const fromAge = photoAge === null ? (estimate?.faces ? estimate.age : 30) : startAge(photoAge, estimate);
  const fxOn = fx && era.effects?.some((e) => e.id === fx) ? fx : null;
  const resultKey = photo ? `${photo}|${era.id}|${presetId}|${fromAge}|${age}|${format}|${fxOn ?? ""}` : "";
  const result = results[resultKey];
  // Cancel while developing (Marcin, 30.11.2026): stops waiting for this picture; the job already sent may still run
  const devAbort = useRef<AbortController | null>(null);
  const cancelDevelop = () => {
    devAbort.current?.abort();
    devAbort.current = null;
    setDeveloping(null);
  };
  const develop = async () => {
    if (!photo || (isNow && !ageOnly) || developing) return;
    const key = resultKey;
    setDeveloping(key);
    setDevError(null);
    setDevDone(null);
    // the way out exists before the first wait (review round 3: a Cancel while the photo was read aborted nothing)
    const ctrl = new AbortController();
    devAbort.current = ctrl;
    try {
      const fd = new FormData();
      fd.append("photo", await (await fetch(photo)).blob(), "photo.jpg");
      fd.append("era", era.id);
      fd.append("preset", presetId);
      fd.append("from", String(fromAge));
      fd.append("to", String(age ?? fromAge));
      fd.append("format", format);
      if (fxOn) fd.append("fx", fxOn);
      if (ctrl.signal.aborted) return;
      const res = await fetch("/api/dev/develop", { method: "POST", body: fd, signal: ctrl.signal });
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? `Error ${res.status}`);
      const url = URL.createObjectURL(await res.blob());
      setResults((r) => ({ ...r, [key]: url }));
      setBefore(false);
      setDevDone(key);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setDevError((e as Error).message);
    } finally {
      // only this call's own way out (a newer call may hold the ref by now)
      if (devAbort.current === ctrl) devAbort.current = null;
      setDeveloping((d) => (d === key ? null : d));
    }
  };


  const look = BAND_LOOK[era.band] ?? BAND_LOOK.now;
  const isNow = era.id === "now";
  // at Now the dial and the age presets are one choice: an age on the dial that is a preset marks that preset, any
  // other age (or none) marks As shot (which then says Older or Younger)
  useEffect(() => {
    if (isNow) setPreset(age === null ? 0 : NOW_AGES.indexOf(age) + 1);
  }, [age, isNow]);
  /** the time the current stop is in: the dot's color and the face of what it says about it */
  const tense: Tense = isNow ? "now" : era.x < NOW_X ? "past" : "future";
  // At Now the age dial alone makes a picture (Marcin, 30.11.2026): only older or younger, the photo otherwise kept.
  // The same 5 years as the prompt (lib/eras/prompt.ts ageMoves): less is no change at all.
  const ageOnly = isNow && age !== null && Math.abs(age - fromAge) >= 5;
  const waitsForTime = isNow && !ageOnly;
  // ── the first trip (TimelineTour): a step at a time, moved on by doing it; off for good after Skip or the last step ──
  const [tour, setTour] = useState<number | null>(null);
  const tourFrom = useRef({ preset: 0 });
  const stepFor = () => (!photo ? 0 : isNow && !ageOnly ? 1 : 2);
  useEffect(() => {
    if (tourState() !== "new") return;
    const t = setTimeout(() => setTour((v) => v ?? stepFor()), 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // no side effects inside the state updater (review round 3: StrictMode runs updaters twice)
  const tourNext = () => {
    if (tour === null) return;
    if (tour >= TOUR.length - 1) {
      setTourOff();
      setTour(null);
      return;
    }
    tourFrom.current = { preset };
    setTour(tour + 1);
  };
  useEffect(() => {
    if (tour === 0 && photo) setTour(1);
    else if (tour === 1 && (!isNow || ageOnly)) {
      tourFrom.current = { preset };
      setTour(2);
    } else if (tour === 2 && (preset !== tourFrom.current.preset || era.presets.length < 2)) setTour(3);
    else if (tour === 3 && age !== null) setTour(4);
    else if (tour === 4 && developing) {
      setTourOff();
      setTour(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour, photo, isNow, ageOnly, preset, age, developing, era.presets.length]);
  const startTour = () => {
    setTourOn();
    setDrawer(null);
    tourFrom.current = { preset };
    setTour(stepFor());
  };
  // the stop as the example panels see it: at Now, the sample people only older or younger; an example shown at one of
  // Now's preset ages belongs to that preset (Marcin, 03.12.2026: Now's presets linked to their examples), so its tile
  // shows it and the panel marks it
  const panelEra: TimelineEra = useMemo(
    () =>
      isNow
        ? { ...era, context: { ...era.context!, examples: nowExamples.map((x) => (NOW_AGES.includes(x.age) ? { ...x, preset: `age-${x.age}` } : x)) } }
        : era,
    [isNow, era, nowExamples],
  );

  return (
    <>
      <Header me={me} guest={guest} />
      {tour !== null && !drawer && !webcam && (
        <TimelineTour step={tour} onNext={tourNext} onSkip={() => { setTourOff(); setTour(null); }} onHide={() => setTour(null)} />
      )}
      {/* one screen, no page scroll: the header (4rem and its 1 px border) and on phones the tab bar (4rem) are taken off */}
      <main onTouchStart={onSwipeStart} onTouchEnd={onSwipeEnd} className="relative mx-auto grid h-[calc(100dvh-8rem-1px)] w-full max-w-[1400px] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] md:h-[calc(100dvh-4rem-1px-var(--promo-h,0px))]">
        <p className="sr-only" aria-live="polite">{announced}</p>
        <div className="relative px-4 pb-2 pt-3 text-center">
          {/* phones: the context (left) and the examples (right) behind their buttons, or a swipe over the photo */}
          <button
            type="button"
            onClick={() => setDrawer("about")}
            aria-label={`About ${era.name}`}
            title={`About ${era.name}`}
            className="absolute left-4 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-line-strong text-ink lg:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></svg>
          </button>
          <button
            type="button"
            onClick={() => setDrawer("examples")}
            aria-label={`Examples of ${era.name}`}
            title={`Examples of ${era.name}`}
            className="absolute right-4 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-line-strong text-ink lg:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h11v14H4zM15 8h5v11h-5M7 15l2.5-3 2 2 1.5-2" /></svg>
            {exHint > 0 && (panelEra.context?.examples.length ?? 0) > 0 && <span key={exHint} aria-hidden="true" className="ex-hint pointer-events-none absolute -inset-[1.5px] rounded-full border-[1.5px] border-accent" />}
            {(panelEra.context?.examples.length ?? 0) > 0 && (
              <span key={`b${exHint}`} className={`absolute -right-0.5 -top-0.5 min-w-[18px] rounded-full bg-ink px-1 font-mono text-[10px] leading-[18px] text-bg ${exHint > 0 ? "ex-hint-badge" : ""}`}>{panelEra.context?.examples.length}</span>
            )}
          </button>
          {exTip && tour === null && drawer === null && (
            <div className="pointer-events-none absolute right-[18px] top-[58px] z-30 flex justify-end lg:hidden">
              <DotSays float side="right" size="sm" role="status">Check examples</DotSays>
            </div>
          )}
          {/* the year and the name on one line (Marcin, 30.11.2026: a little more air in the middle); on phones the year
              stands above the name (Marcin, 03.12.2026: one line has no room for both between the two round buttons) */}
          <div className="mx-auto flex max-w-[calc(100%-120px)] items-baseline justify-center gap-2.5 max-md:flex-col max-md:items-center max-md:gap-0 lg:max-w-none">
            <span className="shrink-0 font-mono text-[24px] font-bold leading-tight tabular-nums md:text-[28px]"><Year label={era.label} /></span>
            {/* the name and the kind of imagined work as one group: the group's baseline is the name's, so the name sits
                on the year's line, and the pill centers on the name's height (Marcin, 30.11.2026) */}
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="min-w-0 truncate font-display text-[20px] italic leading-tight md:text-[22px]">{era.name}</span>
              {/* on phones the chip is its glyph alone, so the name keeps its room (low-resolution review) */}
              <span className="shrink-0 translate-y-0.5"><SourceChip era={era} compact /></span>
            </span>
          </div>
        </div>

        {/* wide screens: the context of the chosen time in the left margin (a paper card; long text scrolls inside) */}
        <aside aria-label="About this time" className="absolute bottom-[108px] left-3 top-3 z-10 hidden w-[clamp(220px,20vw,300px)] flex-col overflow-hidden rounded-lg bg-raised shadow-[0_6px_16px_rgba(20,18,15,.14)] lg:flex">
          <OverlayScroll className="p-4">
            <EraContext era={era} bare onTour={startTour} />
          </OverlayScroll>
        </aside>
        {/* and the era's examples on the sample people in the right margin; both panels run from the top to the timeline (Marcin, 30.11.2026) */}
        <aside aria-label="Examples of this time" className="absolute bottom-[108px] right-3 top-3 z-10 hidden w-[clamp(220px,20vw,300px)] flex-col overflow-hidden rounded-lg bg-raised shadow-[0_6px_16px_rgba(20,18,15,.14)] lg:flex">
          <OverlayScroll className="p-4" scrollData>
            <EraExamples era={panelEra} dev={devNav} presetId={era.presets[preset]?.id} />
          </OverlayScroll>
        </aside>
        {/* the phone drawers: the context from the left, the examples from the right */}
        <div className={`fixed inset-0 z-40 lg:hidden ${drawer ? "" : "pointer-events-none"}`}>
          <button type="button" tabIndex={drawer ? 0 : -1} aria-label="Close" className={`absolute inset-0 bg-black/30 transition-opacity duration-200 ${drawer ? "opacity-100" : "opacity-0"}`} onClick={() => setDrawer(null)} />
          <div
            id="drawer-about"
            role="dialog"
            aria-modal={drawer === "about"}
            inert={drawer !== "about"}
            aria-label={`About ${era.name}`}
            onTouchStart={onSwipeStart}
            onTouchEnd={onSwipeEnd}
            className={`absolute bottom-16 left-0 top-16 w-[min(86vw,360px)] overflow-y-auto rounded-r-xl bg-raised p-4 shadow-[0_12px_28px_rgba(20,18,15,.3)] transition-transform duration-200 ${drawer === "about" ? "translate-x-0" : "-translate-x-full"}`}
          >
            <EraContext era={era} onClose={() => setDrawer(null)} onTour={startTour} />
          </div>
          <div
            id="drawer-examples"
            data-examples-scroll=""
            role="dialog"
            aria-modal={drawer === "examples"}
            inert={drawer !== "examples"}
            aria-label={`Examples of ${era.name}`}
            onTouchStart={onSwipeStart}
            onTouchEnd={onSwipeEnd}
            className={`absolute bottom-16 right-0 top-16 w-[min(86vw,360px)] overflow-y-auto rounded-l-xl bg-raised p-4 shadow-[0_12px_28px_rgba(20,18,15,.3)] transition-transform duration-200 ${drawer === "examples" ? "translate-x-0" : "translate-x-full"}`}
          >
            <div className="mb-2 flex justify-end">
              <button type="button" onClick={() => setDrawer(null)} aria-label="Close" title="Close" className="-mr-1 -mt-1 inline-flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <EraExamples era={panelEra} dev={devNav} presetId={era.presets[preset]?.id} />
          </div>
        </div>
        {/* the middle (Marcin, 30.11.2026: use it better): the photo as large as the row allows, the dials exactly its
            height, small gaps on phones */}
        {/* the slot's height: 4:5 on wide screens; on phones it fills the row, up to 9:16, and the photo shows whole
            inside it, never cropped (Marcin, 01.12.2026) */}
        <div className="flex min-h-0 items-center justify-center gap-1 px-3 [--slot-h:min(100%,520px,calc((100vw-120px)*1.25))] max-md:[--slot-h:min(100%,calc((100vw-120px)*1.7778))] md:gap-1 md:px-4">
          {/* the age in the photo, on the left (the sample people are about thirty) */}
          <AgeDial
            label="Your age"
            title={estimate?.faces ? `How old you are in the photo (we estimate about ${estimate.age})` : "How old you are in the photo"}
            value={photoAge}
            onChange={setPhotoAge}
            onClear={() => setPhotoAge(null)}
            tone="ink"
            mark={estimate?.faces ? estimate.age : undefined}
            note={estimating ? "reading" : photoAge === null ? (estimate?.faces ? `est. ${estimate.age}` : "tap to set") : fromAge !== photoAge ? `using ${fromAge}` : "set by you"}
            side="left"
          />
          {/* the photo, no mount and no outline (Marcin, 01.12.2026: the picture itself fills the slot, at the lg corner);
              4:5, as tall as the row allows, but never wider than the screen less the two age dials (2 x 44) and the gaps */}
          <div
            style={{ height: "var(--slot-h)" }}
            data-tour="photo"
            className="relative aspect-[4/5] shrink-0 rounded-lg max-md:aspect-auto max-md:w-[calc(100vw-120px)]"
          >
          <button
            type="button"
            onClick={() => file.current?.click()}
            className="block h-full w-full"
            tabIndex={photo ? 0 : -1}
            aria-hidden={!photo}
            aria-label={photo && !sample ? "Change the photo" : "Add your photo"}
          >
            <span className="relative block h-full w-full overflow-hidden rounded-lg bg-line">
              {photo && result && !before ? (
                <FormatSheet value={format}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={result} alt={`${sample ? (SUBJECTS.find((x) => x.id === sample)?.name ?? "The sample person") : "Your photo"} developed as ${era.name}`} className="h-full w-full object-cover max-md:object-contain" />
                </FormatSheet>
              ) : photo ? (
                <FormatSheet value={format}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo} alt={sample ? (SUBJECTS.find((x) => x.id === sample)?.name ?? "The sample person") : "Your photo"} className={`h-full w-full ${format === DEFAULT_FORMAT ? "object-cover max-md:object-contain" : "object-contain"} transition-[filter] duration-300`} style={{ filter: result ? "none" : look.filter }} />
                </FormatSheet>
              ) : (
                <span className="block h-full" />
              )}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-multiply transition-opacity duration-300"
                style={{
                  opacity: photo && !result ? look.grain : 0,
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E\")",
                }}
              />
            </span>
          </button>
          {photo && !developing && <FormatPicker value={format} onChange={setFormat} />}
          {developing && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg bg-ink/45 px-6 text-center text-[13px] font-semibold text-bg backdrop-blur-md" aria-live="polite">
              {/* the dot leaves the axis and develops the picture here: its color sweeps through time toward the era
                  (cold to warm into the past, warm to cold into the future), with a sonar ring (Marcin, 03.12.2026) */}
              <DotSays stay tense={tense} mood="loading" toward={tense}>
                {tense === "past" ? `Going back to ${era.label}…` : tense === "future" ? `Going forward to ${era.label}…` : `Making you ${age ?? fromAge}…`}
              </DotSays>
              <span className="text-[12px] font-medium opacity-80">about half a minute</span>
              {/* a quiet way out instead of the X (Marcin, 30.11.2026) */}
              <button
                type="button"
                onClick={cancelDevelop}
                className="pointer-events-auto mt-1 inline-flex h-11 items-center px-4 text-[12px] font-semibold underline decoration-1 underline-offset-4 opacity-80 transition hover:opacity-100"
              >
                Cancel
              </button>
            </div>
          )}
          {result && (
            <button
              type="button"
              onPointerDown={() => setBefore(true)}
              onPointerUp={() => setBefore(false)}
              onPointerLeave={() => setBefore(false)}
              onKeyDown={(e) => e.key === " " && setBefore(true)}
              onKeyUp={() => setBefore(false)}
              className="absolute left-4 top-4 inline-flex h-11 items-center rounded-full bg-ink/70 px-4 text-[12px] font-semibold text-bg backdrop-blur"
              title="Hold to see the photo before"
            >
              {before ? "Before" : "Hold for before"}
            </button>
          )}
          {estimate && estimate.faces === 0 && !devError && (
            <div className="absolute left-4 right-[68px] top-4">
              <DotSays stay float size="sm" mood="oops" sayKey={photo} role="status">We can&apos;t find a face in this photo. A face looking at the camera works best.</DotSays>
            </div>
          )}
          {guess !== null && photoAge === null && !developing && !result && !devError && (
            <div className="absolute left-4 right-[68px] top-4">
              <DotSays float size="sm" mood="hmm" role="status">{`I'd guess about ${guess}. Am I close?`}</DotSays>
            </div>
          )}
          {/* the dot says it: done (two blinks), or oops (a small shake, never red: red is the brand's) */}
          {devError && !developing && (
            <div className="absolute left-4 right-[68px] top-4">
              <DotSays stay float size="sm" mood="oops" role="alert">{devError}</DotSays>
            </div>
          )}
          {devDone && devDone === resultKey && result && !developing && (
            <div className="absolute inset-x-4 bottom-[72px] flex justify-center">
              <DotSays float tense={tense} mood="done" role="status">{isNow ? `There you are, at ${age ?? fromAge}.` : `There you are, in ${era.label}.`}</DotSays>
            </div>
          )}
          {/* the sample people: at the foot of the slot while there is no photo of your own; the one in the slot is inked */}
          {/* with a photo in the slot (yours or a sample), one button empties it and brings the sample faces back
              (Marcin, 30.11.2026: the faces only while the slot is empty) */}
          {photo && !developing && (
            <button
              type="button"
              onClick={clearPhoto}
              aria-label={sample ? "Choose another person" : "Remove your photo"}
              title={sample ? "Choose another person" : "Remove your photo"}
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-ink/70 text-bg backdrop-blur transition hover:bg-ink/85"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          )}
          {/* the empty slot (Marcin, 30.11.2026): two big buttons, Gallery and Camera. On wide screens Gallery is the
              primary one (photos live on the computer); on phones Camera is (the selfie is right there) */}
          {!photo && (
            // one column that fits the slot's own height (low-resolution review, 30.11.2026: at 320 x 568 and 1024 x 600 the
            // content overflowed and the samples covered Gallery): short of room, the face guide goes first, then the
            // line; the samples stay in one row (globals.css .tg-slot-empty)
            <div data-hint={needHint ? "" : undefined} className="tg-slot-empty absolute inset-2 flex flex-col items-center justify-evenly gap-2 px-3 py-3 text-center max-md:pb-7 md:gap-3">
              {/* on phones the sample people stand at the slot's bottom (Marcin, 03.12.2026) and the rest centers above
                  them; on wider screens this wrapper steps aside (contents) and the column stays as it was */}
              <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-evenly gap-2 md:contents">
              {/* a neutral face to say what to bring (Marcin, 30.11.2026; Genniefer's PhotoGuides idea, our own drawing:
                  scripts/render-guide.mjs). A mask, so the line takes the muted text color in every tone */}
              <span
                aria-hidden="true"
                className="tg-guide block h-[72px] w-[72px] shrink-0 bg-current text-muted opacity-70 md:h-[120px] md:w-[120px]"
                style={{ mask: "url(/guides/face.png) center / contain no-repeat", WebkitMask: "url(/guides/face.png) center / contain no-repeat" }}
              />
              {/* the dot waits here for the photo, nudging (Marcin, 03.12.2026: the dot where it fits) */}
              <DotSays size="sm" mood="wait" className="tg-empty-line">Add a photo of a face, looking at the camera</DotSays>
              <div className="flex w-full max-w-[176px] flex-col gap-2 md:max-w-[240px] md:gap-2.5">
                <button
                  type="button"
                  onClick={() => file.current?.click()}
                  data-live-md=""
                  className={`tg-develop inline-flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg md:h-12 md:gap-2 border-[1.5px] border-line-strong bg-raised text-[13px] font-semibold text-ink transition hover:brightness-110 md:text-[14px] md:border-cta md:bg-cta md:text-accent-ink md:shadow-[var(--glow-cta)]`}
                >
                  <ImageSquare size={22} weight="light" aria-hidden="true" />
                  Gallery
                </button>
                <button
                  type="button"
                  onClick={openCamera}
                  data-live-sm=""
                  className={`tg-develop inline-flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg md:h-12 md:gap-2 border-[1.5px] border-cta bg-cta text-[13px] font-semibold text-accent-ink shadow-[var(--glow-cta)] transition hover:brightness-110 md:text-[14px] md:border-line-strong md:bg-raised md:text-ink md:shadow-none`}
                >
                  <Camera size={22} weight="light" aria-hidden="true" />
                  Camera
                </button>
              </div>
              </div>
            <div className="flex w-full shrink-0 flex-wrap justify-center gap-1.5">
              <p className="tg-empty-line mb-0.5 w-full text-center text-xs text-muted">or try it on our samples</p>
              {/* four sample people (Marcin, 30.11.2026): a face each, the age in its label and title */}
              {SUBJECTS.map(({ id, name, age }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={sample === id}
                  aria-label={`Try it on ${name}, about ${age}`}
                  title={`${name}, about ${age}`}
                  onClick={() => trySample(id)}
                  className="tg-sample inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-full transition hover:brightness-110"
                >
                  {/* the face fills the whole button, no ring around it (Marcin, 30.11.2026: no outlines on the samples) */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={exampleUrl(`/examples/subjects/thumb/${id}.webp`)} alt="" className="h-full w-full rounded-full object-cover object-top" />
                </button>
              ))}
            </div>
            </div>
          )}
          </div>
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = ""; // the same file can be picked again
          }} />
          {/* phones: the camera app straight away, the front camera first */}
          <input ref={cameraFile} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }} />
          {webcam && <WebcamDialog onPhoto={(f) => { setWebcam(false); pick(f); }} onClose={() => setWebcam(false)} onGallery={() => { setWebcam(false); file.current?.click(); }} />}

          {/* the age to show, on the other side of the photo */}
          <AgeDial tour="age" label="Age to show" title="The age to show you at, in that time (empty: as in the photo)" value={age} onChange={setAge} onClear={() => setAge(null)} tone="blue" side="right" note={age === null || Math.abs(age - fromAge) < 5 ? "same age" : `${age > fromAge ? "+" : "\u2212"}${Math.abs(age - fromAge)} years`} />
        </div>

        {/* the presets: fixed-height tiles (the row never jumps); on phones the main button stays pinned to the right */}
        <div>
          {/* low tiles (Marcin, 30.11.2026: smaller, above all in height): the swatch as a square at the left, the name
              beside it; the photo gets the room */}
          {/* the row fits between the side cards (Marcin, 30.11.2026). Every row is an accordion (Marcin, 30.11.2026: all
              presets as an accordion): the chosen one open with its name, the rest as their square, opening on hover or
              focus on wide screens, by a tap (which picks it) on phones */}
          <div ref={presetRow} className="mx-auto flex h-[68px] items-center gap-2 px-4 md:h-20 md:w-full md:px-0 lg:w-[calc(100%-2*clamp(220px,20vw,300px)-48px)] md:justify-center">
          {/* when even the folded row is too wide, it scrolls and fades out at the right (Develop stays outside) */}
          <div data-noswipe data-tour="presets" className={`flex min-w-0 flex-1 items-center gap-2 overflow-x-auto [scrollbar-width:none] md:flex-initial md:justify-center-safe ${rowW > 0 && (era.presets.length - 1) * 64 + 176 + 192 > rowW ? "[mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)] pr-6" : ""}`}>
            {/* the campaign effects first (Marcin, 01.12.2026): a tile that switches the effect on or off on top of the
                chosen preset; off, its square with the campaign's icon; on, open with its name, ringed in its color */}
            {!isNow && (era.effects ?? []).map((e) => {
              const on = fxOn === e.id;
              const stage = isCampaign(e.season);
              const Icon = (stage && CAMPAIGN_ICON[e.season!]) || Sparkle;
              const look = stage ? promoOf(e.season as never) : null;
              return (
                <button
                  key={`fx-${e.id}`}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFx(on ? null : e.id)}
                  title={`${e.name}: ${e.line}`}
                  style={stage ? campaignTile(e.season, on) : undefined}
                  className={`flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-lg border-[1.5px] bg-panel p-1 text-left transition-[width] duration-200 md:h-14 ${on ? "w-[136px] md:w-[168px]" : "w-12 md:w-14 md:hover:w-[168px] md:focus-visible:w-[168px]"} ${!stage ? (on ? "border-cta shadow-[inset_0_0_0_1px_var(--color-cta)]" : "border-line") : ""}`}
                >
                  <span className="flex aspect-square h-full shrink-0 items-center justify-center rounded-[max(2px,calc(var(--radius-lg)-5.5px))]" style={look ? { background: look.dark } : { background: "color-mix(in srgb, var(--color-ink) 8%, transparent)" }}>
                    <Icon size={20} weight="fill" aria-hidden="true" style={{ color: look ? look.light : "var(--color-ink)" }} />
                  </span>
                  <span className="min-w-0 pr-1">
                    <span className="block truncate text-xs font-semibold leading-[15px]">
                      {e.season && !stage && <span className="mr-1 rounded-xs border border-line-strong px-1 text-[9px] font-bold uppercase tracking-wide text-ink">New</span>}
                      {on ? `+ ${e.name}` : e.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] leading-[13px] text-muted max-md:hidden" style={look ? { color: look.soft } : undefined}>{on ? "On, tap to take it off" : e.line}</span>
                  </span>
                </button>
              );
            })}
            {era.presets.map((p, i) => {
              const fold = era.presets.length > 1;
              return (
              <button
                key={p.id}
                type="button"
                aria-pressed={i === preset}
                onClick={() => {
                  if (i !== preset) {
                    setExHint((n) => n + 1);
                    if ((panelEra.context?.examples.length ?? 0) > 0 && window.matchMedia("(max-width: 1023px)").matches) firstPick();
                  }
                  setPreset(i);
                  // at Now a preset is an age: it sets the dial (As shot empties it)
                  if (isNow) setAge(i === 0 ? null : NOW_AGES[i - 1]);
                }}
                title={p.name}
                className={`flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-lg border-[1.5px] bg-panel p-1 text-left transition-[width] duration-200 md:h-14 ${fold && i !== preset ? "w-12 md:w-14 md:hover:w-[168px] md:focus-visible:w-[168px]" : "w-[136px] md:w-[168px]"} ${i === preset ? "border-cta shadow-[inset_0_0_0_1px_var(--color-cta)]" : "border-line"}`}
              >
                {/* the preset's own example when there is one (Marcin, 30.11.2026), else the era's palette */}
                {(() => {
                  // As shot at Now: your own photo, just as it is (Marcin, 03.12.2026: the first preset next to the ages);
                  // with no photo yet, the slot's face guide
                  if (isNow && i === 0)
                    return photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt="" className="aspect-square h-full shrink-0 rounded-[max(2px,calc(var(--radius-lg)-5.5px))] object-cover object-top" />
                    ) : (
                      <span className="flex aspect-square h-full shrink-0 items-center justify-center rounded-[max(2px,calc(var(--radius-lg)-5.5px))] bg-raised">
                        <span aria-hidden="true" className="block h-[80%] w-[80%] bg-current text-muted" style={{ mask: "url(/guides/face.png) center / contain no-repeat", WebkitMask: "url(/guides/face.png) center / contain no-repeat" }} />
                      </span>
                    );
                  // an age preset at Now: its example on a sample person at that age, else the age as the machine's
                  // readout (the year's mono), on the panel
                  const ex = (isNow ? panelEra : era).context?.examples.find((x) => x.preset === p.id);
                  if (isNow && i > 0 && !ex)
                    return (
                      <span className="flex aspect-square h-full shrink-0 items-center justify-center rounded-[max(2px,calc(var(--radius-lg)-5.5px))] bg-raised font-mono text-[15px] font-bold tabular-nums text-ink md:text-[17px]">
                        {NOW_AGES[i - 1]}
                      </span>
                    );
                  return ex ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={exampleUrl(ex.thumb ?? ex.src)} alt="" className="aspect-square h-full shrink-0 rounded-[max(2px,calc(var(--radius-lg)-5.5px))] object-cover object-top" />
                  ) : (
                    <span className="flex aspect-square h-full shrink-0 overflow-hidden rounded-[max(2px,calc(var(--radius-lg)-5.5px))]">
                      {(isNow ? ["#C9C2B4", "#9A8F80"] : era.palette).map((c) => (
                        <span key={c} className="flex-1" style={{ background: c }} />
                      ))}
                    </span>
                  );
                })()}
                <span className="min-w-0 pr-1">
                  <span className="block truncate text-xs font-semibold leading-[15px]">
                    {isNow && i === 0 && ageOnly ? (age! > fromAge ? "Older" : "Younger") : p.name}
                  </span>
                  {isNow && i === 0 && ageOnly ? (
                    <span className="mt-0.5 block truncate text-[10px] leading-[13px] text-muted max-md:hidden">At {age}, nothing else changes</span>
                  ) : p.line !== era.line && !p.line.startsWith(`${era.name},`) && (
                    <span className="mt-0.5 block truncate text-[10px] leading-[13px] text-muted max-md:hidden">{p.line}</span>
                  )}
                </span>
              </button>
              );
            })}
          </div>
            {/* Develop as a tile of its own, the size of the presets beside it (Marcin, 30.11.2026: the pill was not pretty):
                the accent fill, a developing-tray glyph and what it costs; on phones it stays pinned to the right */}
            <span
              data-tour="develop"
              className="shrink-0"
              onPointerEnter={() => (!photo ? setNeedHint(true) : waitsForTime && setRulerHint((n) => n + 1))}
              onPointerLeave={() => setNeedHint(false)}
              onClick={() => photo && waitsForTime && setRulerHint((n) => n + 1)}
              onPointerDown={() => photo && waitsForTime && setRulerHint((n) => n + 1)}
            >
            <button
              type="button"
              disabled={!photo || (DEV ? waitsForTime || !!developing : true)}
              onClick={DEV ? develop : undefined}
              title={!photo ? "Add a photo first" : DEV ? (waitsForTime ? "Pick a time on the timeline, or an age to show" : "Development only: a real edit on deAPI, about $0.05") : "Developing comes next"}
              data-live={photo && !waitsForTime && !developing ? "" : undefined}
              className="tg-develop flex h-12 w-[136px] shrink-0 items-center gap-2 rounded-lg border-[1.5px] border-transparent bg-[image:var(--gradient-cta)] p-1 text-left text-accent-ink md:shadow-[var(--glow-cta)] transition hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:border-transparent disabled:bg-none disabled:bg-panel disabled:text-muted disabled:opacity-70 disabled:shadow-none md:static md:ml-2 md:h-14 md:w-[184px]"
            >
              <span className="flex aspect-square h-full shrink-0 items-center justify-center rounded-[max(2px,calc(var(--radius-lg)-5.5px))] bg-black/15">
                {developing ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <MagicWand size={24} weight="light" aria-hidden="true" />
                )}
              </span>
              <span>
                <span className="block text-[14px] font-bold leading-4 md:text-[17px] md:leading-5">{developing ? "Developing" : "Develop"}</span>
                <span className="mt-0.5 block font-mono text-[10px] leading-3 opacity-80 md:text-[11px]">
                  {!photo ? "add a photo" : waitsForTime ? "pick a time or age" : developing ? "half a minute" : `${pricing.items.edit} Moments${DEV ? "" : ", soon"}`}
                </span>
              </span>
            </button>
            </span>
          </div>

          {/* the filter in context (Marcin, 30.11.2026): the ruler is symmetric about the axis (its middle, 48 px): the two
              rows of ticks 2 px off it on each side, their labels the same width and centered on them, Now centered on
              the axis. The ruler's two rows are labeled where they are, Real above the
              axis and Imagined below it; each switches its row on and off.
              Back to Now sits at the right end. */}
          <div className="relative">
            {/* the rows' names in a box over the ruler's left end (Marcin, 30.11.2026: instead of two pills): flush with the
                ruler, split on the axis, Real above and Imagined below, Real and Imagined each
                switch their row on and off (Marcin, 30.11.2026: no box to pick the kinds of imagined works). Each is its
                own checkbox, and the last one on stays on (review round 3: they flipped each other). */}
            <div className="absolute left-0 top-0 z-20 flex h-24 w-[135px] flex-col max-md:hidden border-r border-t border-line bg-bg">
              <button
                type="button"
                role="checkbox"
                aria-checked={showReal}
                onClick={() => setRows(!showReal, showImagined)}
                aria-disabled={showReal && !showImagined}
                title={!showReal ? "Show the real past and science" : showImagined ? "Hide the real past and science" : "One row always stays on"}
                className={`flex h-12 w-full items-center gap-1 px-3 text-left text-[11px] font-semibold uppercase tracking-[.06em] transition hover:bg-raised ${showReal ? "text-ink" : "text-muted"}`}
              >
                {/* a small checkbox (Marcin, 30.11.2026): a thin box, the check in the accent while the row is shown */}
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-xs border border-line-strong text-cta">{showReal && <Glyph d="M6 12.5l4 4L18 8" size={10} />}</span>
                  Real
                </span>
              </button>
              <button
                type="button"
                role="checkbox"
                aria-checked={showImagined}
                onClick={() => setRows(showReal, !showImagined)}
                aria-disabled={showImagined && !showReal}
                title={!showImagined ? "Show the imagined works" : showReal ? "Hide the imagined works" : "One row always stays on"}
                className={`flex h-12 w-full items-center gap-1 border-t border-line px-3 text-left text-[11px] font-semibold uppercase tracking-[.06em] transition hover:bg-raised ${showImagined ? "text-ink" : "text-muted"}`}
              >
                <span className="flex items-center gap-1">
                  <span className="mr-0.5 flex"><span aria-hidden="true" className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-xs border border-line-strong text-cta">{showImagined && <Glyph d="M6 12.5l4 4L18 8" size={10} />}</span></span>
                  Imagined
                </span>
              </button>
            </div>
            {/* the ruler's controls in a box over its right end, the twin of the rows' box on the left (Marcin, 30.11.2026):
                above the axis a step to the stop before and after; below it a jump to the era before and after (Marcin,
                30.11.2026: instead of the first and the last stop) and back to Now. The keys do the same (onKey: the
                arrows, Shift with them, Home), a double tap is Now too, and each control shows its hint and key. A control
                with nowhere to go stays focusable and says so (aria-disabled), so its hint still shows. */}
            {(() => {
              const cell = "group relative flex items-center justify-center text-ink transition hover:bg-raised focus-visible:bg-raised disabled:text-faint";
              // a hint over the control (Marcin, 30.11.2026): what it does and its key, on hover and on keyboard focus;
              // right-aligned, so it never runs off the screen at the ruler's right end; inside, the words over the keys,
              // both centered (Marcin, 30.11.2026)
              // the lower row's hints rise above the whole box, never over the upper row's buttons
              const hint = (what: string, keys: string[], low = false) => (
                <span role="tooltip" className={`pointer-events-none absolute right-2 z-30 ${low ? "bottom-[calc(100%+56px)]" : "bottom-full mb-2"} flex flex-col items-center gap-1 whitespace-nowrap rounded-md bg-raised px-3 py-2 text-center text-[12px] font-medium text-ink opacity-0 shadow-[0_8px_24px_-8px_rgba(0,0,0,.6)] transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100`}>
                  {what}
                  <span className="flex items-center gap-1">
                    {keys.map((k) => (
                      <kbd key={k} className="rounded-xs border border-line-strong px-1.5 py-px font-mono text-[11px] leading-4 text-muted">{k}</kbd>
                    ))}
                  </span>
                </span>
              );
              return (
                <div className="absolute right-0 top-0 z-20 grid h-24 w-[135px] grid-cols-6 max-md:hidden grid-rows-2 border-l border-t border-line bg-bg">
                  <button type="button" onClick={() => stopBefore && goTo(stopBefore)} aria-disabled={!stopBefore} aria-label="The stop before" aria-keyshortcuts="ArrowLeft" className={`${cell} col-span-3 border-r border-line ${stopBefore ? "" : "text-faint"}`}>
                    <Glyph d="M15 6l-6 6 6 6" size={18} />
                    {hint(stopBefore ? `${stopBefore.label}, ${stopBefore.name}` : "The first stop", ["\u2190"])}
                  </button>
                  <button type="button" onClick={() => stopAfter && goTo(stopAfter)} aria-disabled={!stopAfter} aria-label="The stop after" aria-keyshortcuts="ArrowRight" className={`${cell} col-span-3 ${stopAfter ? "" : "text-faint"}`}>
                    <Glyph d="M9 6l6 6-6 6" size={18} />
                    {hint(stopAfter ? `${stopAfter.label}, ${stopAfter.name}` : "The last stop", ["\u2192"])}
                  </button>
                  <button type="button" onClick={() => eraBefore && goTo(eraBefore)} aria-disabled={!eraBefore} aria-label={eraBefore ? `The era before: ${bandName(eraBefore)}` : "The era before"} aria-keyshortcuts="Shift+ArrowLeft" className={`${cell} col-span-2 border-r border-t border-line ${eraBefore ? "" : "text-faint"}`}>
                    <Glyph d="M12 6l-6 6 6 6M19 6l-6 6 6 6" size={16} />
                    {hint(eraBefore ? `Era before: ${bandName(eraBefore)}` : "The first era", ["Shift", "\u2190"], true)}
                  </button>
                  <button type="button" onClick={() => !isNow && goTo(NOW)} aria-disabled={isNow} aria-label="Back to now" aria-keyshortcuts="Home" className={`${cell} col-span-2 border-r border-t border-line ${isNow ? "text-faint" : ""}`}>
                    <ClockCounterClockwise size={17} weight="light" aria-hidden="true" />
                    {hint(isNow ? "You are at Now" : "Back to now, or double-click the timeline", ["Home"], true)}
                  </button>
                  <button type="button" onClick={() => eraAfter && goTo(eraAfter)} aria-disabled={!eraAfter} aria-label={eraAfter ? `The era after: ${bandName(eraAfter)}` : "The era after"} aria-keyshortcuts="Shift+ArrowRight" className={`${cell} col-span-2 border-t border-line ${eraAfter ? "" : "text-faint"}`}>
                    <Glyph d="M12 6l6 6-6 6M5 6l6 6-6 6" size={16} />
                    {hint(eraAfter ? `Era after: ${bandName(eraAfter)}` : "The last era", ["Shift", "\u2192"], true)}
                  </button>
                </div>
              );
            })()}
          </div>

          {/* the timeline: a full-width ruler under a fixed playhead */}
          <div
            ref={box}
            data-tour="ruler"
            role="slider"
            tabIndex={0}
            aria-label="Time"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(era.x * 100)}
            aria-valuetext={`${era.label}, ${era.name}`}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="relative h-24 cursor-grab touch-none select-none overflow-hidden border-t border-line active:cursor-grabbing"
          >
            {/* at Now, until the timeline has been touched, the ruler sways gently left and right to say "drag me"
                (Marcin, 30.11.2026) */}
            <div key={rulerHint} className={`absolute inset-0 ${isNow ? (!rulerTouched ? "tg-nudge" : rulerHint > 0 ? "tg-nudge-once" : "") : ""}`}>
            <div ref={track} className="absolute inset-y-0 left-0" style={{ width: trackW }}>
              {bands.reduce<{ x: number; els: React.ReactNode[] }>(
                (acc, b) => {
                  if (b.side === "future" && acc.x < NOW_X * 100) acc.x = NOW_X * 100 + 1;
                  acc.els.push(
                    <div key={b.id}>
                      <div className="absolute bottom-[43px] h-2.5" style={{ left: (acc.x / 100) * trackW, width: (b.width / 100) * trackW - 2, background: b.color }} />
                      <div className="absolute bottom-1 translate-x-1 whitespace-nowrap text-[10px] text-muted max-md:hidden" style={{ left: (acc.x / 100) * trackW }}>
                        {b.name}
                      </div>
                    </div>,
                  );
                  acc.x += b.width;
                  return acc;
                },
                { x: 0, els: [] },
              ).els}
              {/* the ticks (Marcin, 30.11.2026): the past as it was and the real future (science, research) stand above the
                  band axis in ink, all one length (Marcin, 30.11.2026); fiction hangs below it in purple (no heads: Marcin, 30.11.2026), so the two never mix */}
              {stops.filter((e) => e.id !== "now").map((e) =>
                e.fiction ? (
                  <div key={e.id} className="absolute bottom-[23px] h-[18px] w-0.5 -translate-x-1/2" style={{ left: e.x * trackW, background: kindColor(e.context?.inspired?.kind) }} />
                ) : (
                  <div key={e.id} className="absolute bottom-[55px] h-[18px] w-0.5 -translate-x-1/2 bg-ink" style={{ left: e.x * trackW }} />
                ),
              )}
              {/* Now on the axis: a spot of the one dot (components/TimeDot.tsx); when the dot has something to say elsewhere
                  it goes out here and lights up there */}
              <DotSpot rank={1} color="var(--color-brand)" className="absolute bottom-[43px] h-2.5 w-2.5 -translate-x-1/2" style={{ left: NOW_X * trackW }} />
            </div>
            </div>
            {/* the playhead (Marcin, 30.11.2026): a double arrow like the age dials' markers, two pentagons pointing at the
                axis from above and below, joined by a hairline through it */}
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-0 -translate-x-1/2">
              <span className="absolute inset-y-1 left-1/2 w-0.5 -translate-x-1/2 bg-brand max-md:bottom-0" />
              <span className="absolute left-1/2 top-0 h-5 w-4 -translate-x-1/2 bg-brand shadow" style={{ clipPath: "polygon(0 0, 100% 0, 100% 60%, 50% 100%, 0 60%)" }} />
              {/* on phones the tab bar's Timeline arrow is the lower one (Marcin, 01.12.2026): the hairline runs down to it */}
              <span className="absolute bottom-0 left-1/2 h-5 w-4 -translate-x-1/2 bg-brand shadow max-md:hidden" style={{ clipPath: "polygon(50% 0, 100% 40%, 100% 100%, 0 100%, 0 40%)" }} />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

