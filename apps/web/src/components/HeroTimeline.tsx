"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { eraBands, NOW_AT, timeToX } from "@/bands";

/** one stop: its picture's address, its alt text, its year (CE, negative before) and medium, and for a stop from fiction
 *  the quiet color of its kind of work (resolved on the server: no functions cross) */
export type Moment = { src: string; alt: string; year: number; label: string; name: string; fiction?: string };

const STEP = 3800; // ms on each stop: slow enough to look at the picture
const WALK = 1000; // ms the ruler takes to slide to the next stop (the picture's crossfade takes as long)
const TAP_PAUSE = 8000; // a touch on a phone holds the stop this long, then the walk goes on
const ZOOM = 3.4; // the whole track is this many times wider than the ruler's window

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

// The home page's hero picture (Marcin, 03.12.2026: "too many examples, all alike"; then "let the axis work more like
// the main one"): one print over a small copy of the panel's timeline (apps/app/src/app/timeline/TimeMachine.tsx). The
// same track, era bands and scale (bands.ts, generated from design-system/tokens/eras.ts), wider than its window and
// sliding under a fixed playhead; the stops of the past stand above the band axis in ink, the ones from fiction hang
// below it in their kind's color, Now is a dot on the axis. Drag it and the picture follows the stop under the
// playhead; let go and it snaps to the nearest stop; a tap on a tick takes it there; the arrow keys step. While nobody
// touches it, it walks slowly from stop to stop (Marcin, 03.12.2026); a mouse over it, focus or a touch hold it.
// Reduced motion: no walk, no slide, the stops still answer.
export function HeroTimeline({ moments }: { moments: Moment[] }) {
  const xs = useMemo(() => moments.map((m) => timeToX({ year: m.year })), [moments]);
  const [at, setAt] = useState(0);
  const atRef = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(300);
  const wRef = useRef(300);
  const pos = useRef(xs[0]);
  const raf = useRef(0);
  const over = useRef(false);
  const focused = useRef(false);
  const until = useRef(0);
  const drag = useRef({ on: false, startX: 0, startPos: 0, moved: false });
  const calm = useRef(false); // prefers reduced motion

  const show = useCallback((i: number) => {
    if (i === atRef.current) return;
    atRef.current = i;
    setAt(i);
  }, []);
  const nearest = useCallback((p: number) => xs.reduce((best, x, i) => (Math.abs(x - p) < Math.abs(xs[best] - p) ? i : best), 0), [xs]);
  const place = useCallback(() => {
    if (track.current) track.current.style.transform = `translateX(${wRef.current / 2 - pos.current * wRef.current * ZOOM}px)`;
  }, []);
  const glideTo = useCallback(
    (i: number, ms = WALK) => {
      cancelAnimationFrame(raf.current);
      show(i);
      const from = pos.current;
      const to = xs[i];
      if (calm.current || ms <= 0) {
        pos.current = to;
        place();
        return;
      }
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / ms);
        pos.current = from + (to - from) * ease(k);
        place();
        if (k < 1) raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    },
    [xs, place, show],
  );

  // the ruler's width: the track is ZOOM times it
  useEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      wRef.current = el.clientWidth;
      setW(el.clientWidth);
      place();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [place]);
  useEffect(() => place(), [w, place]);

  // the walk
  useEffect(() => {
    if (calm.current) return;
    const id = setInterval(() => {
      if (over.current || focused.current || drag.current.on || Date.now() < until.current) return;
      glideTo((atRef.current + 1) % moments.length);
    }, STEP);
    return () => clearInterval(id);
  }, [moments.length, glideTo]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onDown = (e: React.PointerEvent) => {
    cancelAnimationFrame(raf.current);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { on: true, startX: e.clientX, startPos: pos.current, moved: false };
    if (e.pointerType !== "mouse") until.current = Date.now() + TAP_PAUSE;
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    if (Math.abs(e.clientX - d.startX) > 5) d.moved = true;
    if (!d.moved) return;
    pos.current = Math.min(xs[xs.length - 1] + 0.04, Math.max(xs[0] - 0.04, d.startPos - (e.clientX - d.startX) / (wRef.current * ZOOM)));
    place();
    show(nearest(pos.current));
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    if (e.pointerType !== "mouse") until.current = Date.now() + TAP_PAUSE;
    if (d.moved) return glideTo(nearest(pos.current), 260);
    // a tap: the stop nearest to where it landed on the track
    const r = box.current!.getBoundingClientRect();
    glideTo(nearest(pos.current + (e.clientX - r.left - r.width / 2) / (r.width * ZOOM)), 500);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const k = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    glideTo(Math.max(0, Math.min(moments.length - 1, atRef.current + (Number.isFinite(k) ? k : k > 0 ? moments.length : -moments.length))), 400);
  };

  const now = moments[at];
  const T = w * ZOOM;
  let bx = 0;
  return (
    <figure
      className="mx-auto w-full max-w-[340px]"
      onPointerEnter={(e) => e.pointerType === "mouse" && (over.current = true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && (over.current = false)}
    >
      {/* on a phone the picture stays narrow and the ruler runs wider, like the panel's full-width one */}
      <div className="relative mx-auto aspect-[3/4] max-w-[240px] overflow-hidden rounded-xl bg-panel sm:max-w-none shadow-[0_24px_60px_-24px_rgba(0,0,0,.8)]">
        {moments.map((m, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={m.src}
            src={m.src}
            alt={i === at ? m.alt : ""}
            aria-hidden={i === at ? undefined : true}
            loading={i < 2 ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 motion-reduce:transition-none ${i === at ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>
      <figcaption className="mx-auto mt-4 flex max-w-[240px] items-baseline sm:max-w-none justify-between gap-3 px-1" aria-live="polite">
        <span className="font-mono text-sm text-[#FF5F45]">{now.label}</span>
        <span className="truncate text-sm font-semibold">{now.name}</span>
      </figcaption>
      {/* the ruler: the panel's timeline in small, fading out at both ends */}
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label="Time"
        aria-valuemin={0}
        aria-valuemax={moments.length - 1}
        aria-valuenow={at}
        aria-valuetext={`${now.label}, ${now.name}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        // only keyboard focus holds it: a click focuses too, and the walk goes on once the mouse leaves
        onFocus={(e) => (focused.current = e.currentTarget.matches(":focus-visible"))}
        onBlur={() => (focused.current = false)}
        className="relative mt-3 h-16 cursor-grab touch-pan-y select-none overflow-hidden rounded-md outline-none [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)] focus-visible:ring-2 focus-visible:ring-[#FF5F45]/60 active:cursor-grabbing"
      >
        <div ref={track} className="absolute inset-y-0 left-0 will-change-transform" style={{ width: T }}>
          {eraBands.map((b) => {
            if (b.side === "future" && bx < NOW_AT * 100) bx = NOW_AT * 100 + 1;
            const left = (bx / 100) * T;
            bx += b.width;
            return <div key={b.id} className="absolute top-[27px] h-2" style={{ left, width: (b.width / 100) * T - 2, background: b.color }} />;
          })}
          {moments.map((m, i) =>
            m.fiction ? (
              <span key={m.src} className="absolute top-[37px] h-3.5 w-0.5 -translate-x-1/2" style={{ left: xs[i] * T, background: m.fiction }} />
            ) : (
              <span key={m.src} className="absolute top-[11px] h-3.5 w-0.5 -translate-x-1/2 bg-ink" style={{ left: xs[i] * T }} />
            ),
          )}
          {/* Now on the axis: in the middle of the gap between the past and the future, where the panel puts it (NOW_AT), not at
              the end of the Digital band. A plain mark, not a spot of the one dot: the ruler clips it while it walks the past,
              and the dot would hide in there instead of going home to the logo */}
          <span className="absolute top-[27px] h-2 w-2 -translate-x-1/2 rounded-full bg-[#FF5F45]" style={{ left: NOW_AT * T }} />
        </div>
        {/* the playhead: the panel's double arrow, two pentagons pointing at the axis, a hairline through it */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-0">
          <span className="absolute inset-y-0.5 left-1/2 w-0.5 -translate-x-1/2 bg-[#FF5F45]" />
          <span className="absolute left-1/2 top-0 h-3.5 w-3 -translate-x-1/2 bg-[#FF5F45]" style={{ clipPath: "polygon(0 0, 100% 0, 100% 60%, 50% 100%, 0 60%)" }} />
          <span className="absolute bottom-0 left-1/2 h-3.5 w-3 -translate-x-1/2 bg-[#FF5F45]" style={{ clipPath: "polygon(50% 0, 100% 40%, 100% 100%, 0 100%, 0 40%)" }} />
        </div>
      </div>
    </figure>
  );
}
