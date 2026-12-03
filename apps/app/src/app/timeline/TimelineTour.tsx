"use client";

// The first trip, told quietly (Marcin, 30.11.2026: a simple onboarding and tutorial, discreet, never in the way, and
// one that can be turned off). Five small cards, one at a time, each beside the thing it is about: the photo, the
// timeline, the looks, the age, Develop. No backdrop and nothing blocked: the page works as usual under it, and doing
// the step moves the tour on by itself (TimeMachine decides when). "Skip tour" turns it off for good on this device;
// "Take the tour" in the time's card brings it back.
// The dot guides it (Marcin, 03.12.2026: "the tour uses the dot and what it can do"). The card is the dot's trail
// (DotSays' look): the one dot (components/TimeDot.tsx) leaves Now on the axis and lights up in the trail's round end,
// on the side of the thing the step is about (mirrored left of it); each step it goes out and lights up at the next
// one, the trail unrolling from it, and after the last it goes home to the axis. Each line speaks in its time (the dot's color and the line's face): the ruler's step says the past in
// the past's serif and the future in the future's face. Each step has its mood: the dot nudges at the empty photo and
// at Develop, and squashes "hmm" at the age.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DotSpot, type DotMood, type Tense } from "@/components/TimeDot";

type Line = { text: string; tense?: Tense };
export type TourStep = { id: string; lines: Line[]; place: "top" | "bottom" | "left" | "right"; align?: "start"; tense?: Tense; mood?: DotMood };

export const TOUR: TourStep[] = [
  { id: "photo", lines: [{ text: "Start with a photo of your face, looking at the camera. Or borrow one of our sample people." }], place: "right", mood: "wait" },
  // at the ruler's left end, off the photo, its shape pill and the presets (review round 3: it covered them)
  {
    id: "ruler",
    lines: [
      { text: "Drag the timeline to travel." },
      { text: "Left: cave walls, oil and the first photographs.", tense: "past" },
      { text: "Right: the futures people dreamed up.", tense: "future" },
    ],
    place: "top",
    align: "start",
  },
  { id: "presets", lines: [{ text: "Each time has a few looks. Pick one; the examples beside it show it on our sample people." }], place: "top" },
  { id: "age", lines: [{ text: "Older or younger? Set the age to show; leave it at the same age to stay as you are." }], place: "left", mood: "hmm" },
  { id: "develop", lines: [{ text: "Press Develop when it looks right. You always see the price first." }], place: "top", mood: "wait" },
];
const says = (s: TourStep) => s.lines.map((l) => l.text).join(" ");

// on this device only (a convenience: the page works without storage)
const KEY = "tg-tour";
export const tourState = (): "new" | "off" => {
  try {
    return localStorage.getItem(KEY) ? "off" : "new";
  } catch {
    return "off";
  }
};
export const setTourOff = () => {
  try {
    localStorage.setItem(KEY, "off");
  } catch {}
};
export const setTourOn = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {}
};

const W = 272;
const GAP = 12;

export function TimelineTour({ step, onNext, onSkip, onHide }: { step: number; onNext: () => void; onSkip: () => void; onHide: () => void }) {
  const s = TOUR[step];
  const [at, setAt] = useState<{ x: number; y: number; place: TourStep["place"] } | null>(null);
  const card = useRef<HTMLDivElement>(null);

  // beside its target ([data-tour=<id>]), kept on screen; it follows the layout as it changes
  useLayoutEffect(() => {
    if (!s) return;
    const place = () => {
      const t = document.querySelector<HTMLElement>(`[data-tour="${s.id}"]`);
      const c = card.current;
      if (!t || !t.offsetParent || !c) return setAt(null);
      const r = t.getBoundingClientRect();
      const h = c.offsetHeight || 120;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = Math.min(W, vw - 32);
      let p = s.place;
      // no room at the side on a narrow screen: above instead
      if ((p === "left" && r.left < w + GAP + 16) || (p === "right" && vw - r.right < w + GAP + 16)) p = "top";
      // a target taller than the room above it (the photo slot on a phone): the card sits inside its top edge
      const inside = p === "top" && r.top - h - GAP < 72;
      let x: number;
      let y: number;
      if (p === "top" || p === "bottom") {
        x = s.align === "start" ? r.left + 16 : r.left + r.width / 2 - w / 2;
        // a target too tall for the room above (the photo slot on a phone): the card rises as high as the header lets
        // it and overlaps only the slot's top, where the guide is (low-resolution review: inside, it hid Gallery)
        y = p === "top" ? (inside ? 72 : r.top - h - GAP) : r.bottom + GAP;
      } else {
        x = p === "left" ? r.left - w - GAP : r.right + GAP;
        y = r.top + r.height / 2 - h / 2;
      }
      const cx = Math.min(vw - w - 16, Math.max(16, x));
      const cy = Math.min(vh - h - 16, Math.max(72, y));
      const next = { x: Math.round(cx), y: Math.round(cy), place: p };
      // only a real move re-renders (review round 3: it re-rendered every 400 ms)
      setAt((a) => (a && a.x === next.x && a.y === next.y && a.place === next.place ? a : next));
    };
    place();
    const id = window.setInterval(place, 400);
    window.addEventListener("resize", place);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("resize", place);
    };
  }, [s]);

  // Esc closes the card for now (the tour waits until the page is opened again)
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && !document.querySelector('[aria-expanded="true"], [aria-modal="true"]:not([inert])') && onHide();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onHide]);

  if (!s || typeof document === "undefined") return null;
  const last = step === TOUR.length - 1;
  // the card is the dot's trail (Marcin, 03.12.2026: every word of the dot looks the same): the dot in its round end,
  // the lines and the buttons flush to the dot; left of its target the trail is mirrored, so the dot stays next to it
  const flip = at?.place === "left";
  const tense = s.tense ?? "now";
  return createPortal(
    <div
      ref={card}
      role="dialog"
      aria-modal="false"
      aria-label={`Tour, step ${step + 1} of ${TOUR.length}`}
      style={{ position: "fixed", left: at?.x ?? -9999, top: at?.y ?? -9999, width: `min(${W}px, calc(100vw - 32px))` }}
      className={`dot-trail dot-trail-md dot-trail-${tense} ${flip ? "dot-trail-flip" : ""} z-40 ${at ? "" : "invisible"}`}
    >
      {/* a new spot each step: the dot goes out at the last one and lights up here, and the trail unrolls from it */}
      <DotSpot key={step} rank={3} tense={tense} mood={s.mood ?? "idle"} className="dot-trail-dot shrink-0" />
      <div key={`lines-${step}`} className="flex min-w-0 flex-1 flex-col gap-1">
        {s.lines.map((l) => (
          <p key={l.text} className={`tdot-line tdot-line-${l.tense ?? "now"}`}>{l.text}</p>
        ))}
        <span className="sr-only" role="status">{says(s)}</span>
        <div className={`-mb-1.5 mt-1.5 flex items-center justify-between gap-3 ${flip ? "flex-row-reverse" : ""}`}>
          <span className="font-mono text-[11px] text-[#F1EDE6]/60">
            {step + 1} / {TOUR.length}
          </span>
          <span className={`flex items-center gap-1 ${flip ? "flex-row-reverse" : ""}`}>
            {/* out of the way, small and muted: turns the tour off; "Take the tour" in the time's card brings it back */}
            <button type="button" onClick={onSkip} className="inline-flex h-11 items-center px-2 text-[12px] text-[#F1EDE6]/60 hover:text-[#F1EDE6]">
              Skip tour
            </button>
            <button type="button" onClick={onNext} className="btn-ghost h-11 px-3 text-[12px]">
              {last ? "Done" : "Next"}
            </button>
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
