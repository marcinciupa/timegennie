"use client";

// A scrolling panel with the family's overlay scrollbar (NitroGennie's ".oscroll", carried from Genniefer's
// OverlayScroll on 30.11.2026 for TimeGennie's side panels: Marcin, "look how the other projects do it"): the browser's
// own bar is hidden, a thin rounded thumb is drawn over the content, so nothing shifts when it appears. It shows while you scroll or point at the panel and fades out a moment later; you can drag
// it. Touch screens keep the usual swipe (the thumb only shows while moving). TimeGennie: the thumb in the ink, quiet.
// What is out of view is never a surprise (Marcin, 23.11.2026): the edge where more is hidden fades out, and while
// more is below, a round "More below" button at the foot scrolls on by most of a screen.
// TimeGennie: the edge fades are gentle (Marcin, 30.11.2026: the fade was too strong), to half, not to nothing.

import { useCallback, useEffect, useRef, useState } from "react";
import { CaretDown } from "@phosphor-icons/react/dist/ssr";

// the thumb's track keeps the same margin as the panel's content (Marcin, 30.11.2026): 16 px at the top and the bottom,
// the panels' p-4, so the bar starts and ends level with the first and the last thing in it
const INSET = 16;

export function OverlayScroll({ children, className = "", outer = "", scrollData = false }: { children: React.ReactNode; className?: string; outer?: string; scrollData?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ top: number; height: number } | null>(null);
  const [on, setOn] = useState(false);
  const [drag, setDrag] = useState(false);
  // is there more above / below what shows
  const [more, setMore] = useState({ up: false, down: false });
  const hide = useRef<ReturnType<typeof setTimeout>>(undefined);

  const update = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const h = el.clientHeight;
    const sh = el.scrollHeight;
    setMore((m) => {
      const up = el.scrollTop > 2;
      const down = el.scrollTop + h < sh - 2;
      return m.up === up && m.down === down ? m : { up, down };
    });
    if (sh <= h + 1) return setBar(null);
    const th = Math.max(36, ((h - 2 * INSET) * h) / sh);
    setBar({ height: th, top: INSET + ((h - th - 2 * INSET) * el.scrollTop) / (sh - h) });
  }, []);

  const flash = useCallback(() => {
    update();
    setOn(true);
    clearTimeout(hide.current);
    hide.current = setTimeout(() => setOn(!!box.current?.parentElement?.matches(":hover")), 900);
  }, [update]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    for (const c of Array.from(el.children)) ro.observe(c);
    const mo = new MutationObserver(() => requestAnimationFrame(update));
    mo.observe(el, { childList: true, subtree: true });
    update();
    return () => {
      ro.disconnect();
      mo.disconnect();
      clearTimeout(hide.current);
    };
  }, [update]);

  const grab = (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = box.current;
    if (!el || !bar) return;
    e.preventDefault();
    const t = e.currentTarget;
    t.setPointerCapture(e.pointerId);
    setDrag(true);
    const y0 = e.clientY;
    const s0 = el.scrollTop;
    const range = el.clientHeight - bar.height - 2 * INSET;
    const max = el.scrollHeight - el.clientHeight;
    const move = (ev: PointerEvent) => {
      el.scrollTop = s0 + ((ev.clientY - y0) * max) / Math.max(1, range);
    };
    const up = () => {
      setDrag(false);
      t.removeEventListener("pointermove", move);
      t.removeEventListener("pointerup", up);
      t.removeEventListener("pointercancel", up);
      flash();
    };
    t.addEventListener("pointermove", move);
    t.addEventListener("pointerup", up);
    t.addEventListener("pointercancel", up); // a drag the system took away ends too (review round 3)
  };

  return (
    <div
      className={`relative min-h-0 flex-1 ${outer}`}
      onPointerEnter={flash}
      onPointerLeave={() => {
        clearTimeout(hide.current);
        hide.current = setTimeout(() => setOn(false), 400);
      }}
    >
      {/* the hidden edges fade: a mask, so it works on any background */}
      <div
        ref={box}
        onScroll={flash}
        {...(scrollData ? { "data-examples-scroll": "" } : {})}
        style={{ maskImage: fade(more), WebkitMaskImage: fade(more) }}
        className={`scrollbar-none h-full overflow-y-auto ${className}`}
      >
        {children}
      </div>
      {more.down && (
        <button
          type="button"
          onClick={() => box.current?.scrollBy({ top: box.current.clientHeight * 0.7, behavior: "smooth" })}
          aria-label="More below"
          // quiet (Marcin, 30.11.2026: more discreet): a small glass chip in the muted ink, no fill color, no shadow
          className="absolute bottom-3 right-4 flex h-7 items-center gap-1 rounded-full border border-line bg-bg/60 px-2.5 text-[11px] font-medium text-muted backdrop-blur transition hover:text-ink"
        >
          More
          <CaretDown size={12} weight="regular" />
        </button>
      )}
      {bar && (
        <span
          aria-hidden="true"
          onPointerDown={grab}
          style={{ top: bar.top, height: bar.height }}
          className={`absolute right-1 w-1.5 cursor-grab touch-none rounded-full bg-ink/35 transition-[opacity,width] duration-300 hover:w-2 ${on || drag ? "opacity-100" : "opacity-0"} ${drag ? "w-2 cursor-grabbing" : ""}`}
        />
      )}
    </div>
  );
}

const fade = ({ up, down }: { up: boolean; down: boolean }) =>
  up || down ? `linear-gradient(to bottom, ${up ? "rgba(0,0,0,.5) 0, #000 24px" : "#000 0"}, ${down ? "#000 calc(100% - 24px), rgba(0,0,0,.5) 100%" : "#000 100%"})` : undefined;
