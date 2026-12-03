"use client";
// TimeGennie has no mascot (Marcin, 03.12.2026): the voice of every hint is the dot, the red dot of Now. There is ONE
// dot (Marcin, 03.12.2026: "one dot, but it can show up in different places"): <TheDot /> in the root layout picks
// where it stands, and the places it can stand are spots (<DotSpot />, which draw it in the page): the dot in the logo,
// Now on the timeline's axis, the start of a line it says (<DotSays />), the tour's card. When
// another takes over (it has something to say), the dot goes out where it stood (the axis) and lights up there
// (Marcin, 03.12.2026: "it disappears from the axis and shows up somewhere else"), never flying across the page.
// Which spot holds it: among the spots on screen, the highest rank, then the one that spoke last (TheDot).
// Until the script runs, each spot draws a still dot of its own, so the page never misses it.
//
// The dot follows the time of the spot it stands in:
// - now (the default, neutral lines): the safelight vermilion, the text face;
// - past: the past's amber, the past's serif (italic);
// - future: the cool coral, the future's condensed face (Marcin, 03.12.2026: the plain coral, no cold glow).
// The colors are the accent anchors of lib/timeTone.ts (a proposal for Marcin; the token files are untouched).
// Its character lives in micro-expressions (globals.css, `.tdot`): it breathes, pops up when it lands or speaks, leans
// 3 px toward its time (left for the past, right for the future, as on the axis), sweeps through time while it loads,
// blinks twice when a picture is done, squashes "hmm" when it guesses, shakes a little when something fails and
// nudges toward what it waits for. With reduced motion it simply changes place and only its color moves.
import { useEffect, useRef, useState } from "react";

export type Tense = "now" | "past" | "future";
export type DotMood = "idle" | "loading" | "done" | "hmm" | "oops" | "wait";

type Spot = { el: HTMLElement; rank: number; said: number; hold: number };
const spots = new Set<Spot>();

/** A place the dot can stand. The dot is drawn right here, in the page (Marcin, 03.12.2026: an overlay over the page
 *  drifted from its place when the page was pulled past its edge, and showed over the header and the axis' panels):
 *  so it moves with its content, and whatever covers its place covers it too. Only the spot the dot stands in shows
 *  it (`data-here`, set by <TheDot />); the others keep its place, empty. Size and position come from className. */
export function DotSpot({ rank = 0, tense = "now", mood = "idle", toward, color, sayKey, hold = Infinity, className = "", style }: {
  /** who gets the dot when several spots are on screen: the tour 3, a line 2, the axis 1, the logo 0 */
  rank?: number;
  tense?: Tense;
  mood?: DotMood;
  /** loading: the time it travels to (the sweep runs from the far side of now toward it); the tense when left out */
  toward?: Tense;
  /** a fixed color instead of the tense's (the axis follows the page's brand, the logo keeps its vermilion) */
  color?: string;
  /** a new value means the spot says something new: it takes the dot (among its rank) and the dot pops */
  sayKey?: unknown;
  /** ms the spot keeps the dot after it spoke; then the dot goes home (the axis, the logo) until it speaks again.
   *  Homes, the tour and anything still going on (loading, an error) keep it as long as they are there. */
  hold?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const spot = useRef<Spot | null>(null);
  useEffect(() => {
    const s: Spot = { el: ref.current!, rank, said: rank > 0 ? performance.now() : 0, hold };
    spot.current = s;
    spots.add(s);
    return () => void spots.delete(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (spot.current) Object.assign(spot.current, { rank, hold });
  }, [rank, hold]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (spot.current) spot.current.said = performance.now();
  }, [sayKey]);
  const to = mood === "loading" ? (toward ?? tense) : null;
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-dot-spot=""
      className={`tdot tdot-${tense} tdot-${mood} ${to ? `tdot-to-${to}` : ""} ${className}`}
      style={color ? { ...style, ["--c" as string]: color } : style}
    />
  );
}

/** The one dot: it draws nothing itself, it picks the spot the dot stands in. Mounted once, in the root layout.
 *  Among the spots on screen: the highest rank, then the one that spoke last; a spot that has said its piece (its
 *  hold is over) gives the dot back. When the spot changes, the dot goes out where it stood and lights up at the new
 *  one; it never travels across the page. */
export function TheDot() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("dot-live");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    // it goes out and lights up by scaling and fading at once, with a light bounce (Marcin, 03.12.2026; globals.css)
    const OUT = 340; // ms it takes to go out (tdot-out)
    let cur: Spot | null = null;
    let lastSaid = 0;
    let leaving: { el: HTMLElement; timer: number } | null = null;
    let popTimer = 0;
    let raf = 0;
    // data-pop: it says something new where it stands; data-in: it lights up where it lands
    const pop = (el: HTMLElement, attr = "data-pop") => {
      el.removeAttribute("data-pop");
      el.removeAttribute("data-in");
      void el.offsetWidth;
      el.setAttribute(attr, "");
      clearTimeout(popTimer);
      popTimer = window.setTimeout(() => el.removeAttribute(attr), 560);
    };
    const light = (s: Spot) => {
      s.el.setAttribute("data-here", "");
      pop(s.el, "data-in");
    };
    const goOut = (el: HTMLElement, then: () => void) => {
      if (leaving) { clearTimeout(leaving.timer); leaving.el.removeAttribute("data-here"); leaving.el.removeAttribute("data-out"); }
      if (reduced.matches) { el.removeAttribute("data-here"); then(); return; }
      el.setAttribute("data-out", "");
      leaving = {
        el,
        timer: window.setTimeout(() => {
          el.removeAttribute("data-here");
          el.removeAttribute("data-out");
          leaving = null;
          then();
        }, OUT),
      };
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const vw = window.innerWidth, vh = window.innerHeight;
      let best: Spot | null = null;
      for (const s of spots) {
        if (now - s.said > s.hold || !s.el.isConnected) continue; // it has said its piece: the dot goes home
        const r = s.el.getBoundingClientRect();
        // a spot that is not laid out has no box; the logo's spot keeps its height while its width closes up. Its layout
        // size, not the drawn one: the dot arrives from scale 0, and a drawn box of 0 made it flicker between spots
        if ((!s.el.offsetWidth && !s.el.offsetHeight) || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
        if (!best || s.rank > best.rank || (s.rank === best.rank && s.said > best.said)) best = s;
      }
      if (best === cur) {
        if (best && best.said !== lastSaid) { lastSaid = best.said; if (!leaving) pop(best.el); }
        return;
      }
      const next = best;
      const prev = cur;
      cur = next;
      lastSaid = next?.said ?? 0;
      if (prev?.el.isConnected && prev.el.hasAttribute("data-here")) goOut(prev.el, () => next && cur === next && light(next));
      else if (next) light(next);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(popTimer);
      if (leaving) clearTimeout(leaving.timer);
      for (const s of spots) s.el.removeAttribute("data-here");
      root.classList.remove("dot-live");
    };
  }, []);
  return null;
}

/** A line in the dot's voice: its trail (Marcin, 03.12.2026: "the text it says shows on a dark ground like a cloud,
 *  aligned from the dot, and may cover other things as long as it is not in the way"). Our own shape, not a bubble: a
 *  dark trail of light that unrolls out of the dot. Its round end holds the dot (the corner concentric with the dot's
 *  halo), the far end is cut almost square, and a hairline in the line's time runs along its foot from the dot and
 *  fades out, like a stretch of the timeline. The text starts at the dot and every line keeps that edge. The trail is
 *  out only while the dot stands in it: when the dot goes somewhere else it rolls back into it, and it unrolls again
 *  when the dot comes back. While the dot is elsewhere its place closes up and the words start where it would stand;
 *  coming back, it pushes them aside to make its room (Marcin, 03.12.2026; globals.css).
 *  In the page's flow the dot's edge is the container's edge and the dark ground reaches past it (Marcin, 03.12.2026).
 *  `float`: laid over the page (a guess, a done, an oops), never taking a click.
 *  One time per line: a line about two times is two lines. */
export function DotSays({ children, tense = "now", mood = "idle", toward, sayKey, size = "md", side = "left", stay = false, float = false, role, className = "" }: {
  children: React.ReactNode;
  tense?: Tense;
  mood?: DotMood;
  toward?: Tense;
  /** a new value: it says something new (by default a change of the text) */
  sayKey?: unknown;
  size?: "sm" | "md";
  /** keep the dot here while this is on (loading, an error); otherwise it stays for the time it takes to read the line
   *  and then goes home, and pointing at the line (or focusing it) makes it say it again */
  stay?: boolean;
  /** which side of the text the dot stands on (Marcin, 03.12.2026); the text is flush to it: left-aligned with the dot
   *  on the left, right-aligned with it on the right (a line at the right edge of the page) */
  side?: "left" | "right";
  float?: boolean;
  role?: "status" | "alert";
  className?: string;
}) {
  const text = typeof children === "string" ? children : undefined;
  // key: each time it says the line (the dot pops); said: each new line (the words fade in). Pointing at the line says
  // it again without fading the words out and back in (Marcin, 03.12.2026: the text vanished and came back on hover)
  const [key, setKey] = useState(0);
  const [said, setSaid] = useState(0);
  const last = useRef<unknown>(sayKey ?? text);
  useEffect(() => {
    const now = sayKey ?? text;
    if (last.current === now) return;
    last.current = now;
    setKey((k) => k + 1);
    setSaid((k) => k + 1);
  }, [text, sayKey]);
  // about as long as it takes to read it: 2.5 s and a little per letter, 4 to 9 s
  const words = text ?? (typeof children === "string" ? children : "");
  const hold = stay ? Infinity : Math.min(9000, Math.max(4000, 2500 + words.length * 55));
  // the rolled-up trail takes no pointer (it is clipped), so its box listens: pointing at the place brings the dot back
  const box = useRef<HTMLDivElement>(null);
  const again = () => {
    if (!box.current?.querySelector("[data-here]")) setKey((k) => k + 1);
  };
  const listen = !stay && !float;
  return (
    <div ref={box} onPointerEnter={listen ? again : undefined} onFocus={listen ? again : undefined} className={`w-fit max-w-full ${className}`}>
    <div role={role} className={`dot-trail dot-trail-${size} dot-trail-${tense} ${side === "right" ? "dot-trail-flip" : ""} ${float ? "dot-trail-float pointer-events-none" : "dot-trail-edge"}`}>
      <DotSpot rank={2} tense={tense} mood={mood} toward={toward} sayKey={key} hold={hold} className="dot-trail-dot shrink-0" />
      <p key={said} className={`tdot-line tdot-line-${tense}`}>{children}</p>
    </div>
    </div>
  );
}
