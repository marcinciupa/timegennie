"use client";

// The first trip, told quietly (Marcin, 30.11.2026: a simple onboarding and tutorial, discreet, never in the way, and
// one that can be turned off). Five small cards, one at a time, each beside the thing it is about: the photo, the
// timeline, the looks, the age, Develop. No backdrop and nothing blocked: the page works as usual under it, and doing
// the step moves the tour on by itself (TimeMachine decides when). "Skip tour" turns it off for good on this device;
// "Take the tour" in the time's card brings it back. The card has the look of the skeleton's old tips (a panel card with an arrow).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type TourStep = { id: string; text: string; place: "top" | "bottom" | "left" | "right"; align?: "start" };

export const TOUR: TourStep[] = [
  { id: "photo", text: "Start with a photo of your face, looking at the camera. Or borrow one of our sample people.", place: "right" },
  // at the ruler's left end, off the photo, its shape pill and the presets (review round 3: it covered them)
  { id: "ruler", text: "Drag the timeline to travel. Each tick is a moment, made the way that time made pictures.", place: "top", align: "start" },
  { id: "presets", text: "Each time has a few looks. Pick one; the examples beside it show it on our sample people.", place: "top" },
  { id: "age", text: "Older or younger? Set the age to show; leave it at the same age to stay as you are.", place: "left" },
  { id: "develop", text: "Press Develop when it looks right. You always see the price first.", place: "top" },
];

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
  const [at, setAt] = useState<{ x: number; y: number; arrow: number; place: TourStep["place"] } | null>(null);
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
      // the arrow points at the target's middle, wherever the card was pushed to
      const arrow = p === "top" || p === "bottom" ? Math.min(w - 20, Math.max(20, (s.align === "start" ? r.left + 160 : r.left + r.width / 2) - cx)) : Math.min(h - 20, Math.max(20, r.top + r.height / 2 - cy));
      const next = { x: Math.round(cx), y: Math.round(cy), arrow: Math.round(arrow), place: p };
      // only a real move re-renders (review round 3: it re-rendered every 400 ms)
      setAt((a) => (a && a.x === next.x && a.y === next.y && a.arrow === next.arrow && a.place === next.place ? a : next));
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
  return createPortal(
    <div
      ref={card}
      role="dialog"
      aria-modal="false"
      aria-label={`Tour, step ${step + 1} of ${TOUR.length}`}
      style={{ left: at?.x ?? -9999, top: at?.y ?? -9999, width: `min(${W}px, calc(100vw - 32px))` }}
      className={`pop-in fixed z-40 rounded-xl bg-panel p-3 text-[13px] leading-snug text-ink shadow-[0_16px_40px_-16px_rgba(0,0,0,0.7)] ${at ? "" : "invisible"}`}
    >
      {at && (
        <span
          aria-hidden="true"
          className="absolute h-3 w-3 rotate-45 bg-panel"
          style={
            at.place === "top"
              ? { bottom: -6, left: at.arrow - 6 }
              : at.place === "bottom"
                ? { top: -6, left: at.arrow - 6 }
                : at.place === "left"
                  ? { right: -6, top: at.arrow - 6 }
                  : { left: -6, top: at.arrow - 6 }
          }
        />
      )}
      <p>{s.text}</p>
      <span className="sr-only" role="status">{s.text}</span>
      <div className="mt-2.5 flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-muted">
          {step + 1} / {TOUR.length}
        </span>
        <span className="flex items-center gap-1">
          {/* out of the way, small and muted: turns the tour off; "Take the tour" in the time's card brings it back */}
          <button type="button" onClick={onSkip} className="inline-flex h-11 items-center px-2 text-[12px] text-muted hover:text-ink">
            Skip tour
          </button>
          <button type="button" onClick={onNext} className="btn-ghost h-11 px-3 text-[12px]">
            {last ? "Done" : "Next"}
          </button>
        </span>
      </div>
    </div>,
    document.body,
  );
}
