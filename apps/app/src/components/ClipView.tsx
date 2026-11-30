"use client";

// Copied to apps/web/src/components/ClipView.tsx for the landing's effect pages: change both.

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

// One clip, big (Patryk 10.11, after higgsfield.ai/shorts-studio): the clip as large as the screen allows, on a backdrop
// made from its own picture, and a panel beside it with who made it, what it is, how to share it and what to do next.
// The library's open view and an effect's examples use it, so a clip looks the same wherever it is opened.
// Phones (Patryk 12.11: "coś jak na TikToku"): the clip fills the screen, a swipe up or down goes to the next or the
// previous one, what to do with it sits under the thumb, and the panel is a sheet that comes up from the bottom.

export interface ClipMedia {
  src: string | null; // null while it is still being made, or when it failed
  poster?: string | null; // the backdrop and the first frame; for an image, the image itself
  kind: "video" | "image";
  aspect: string; // 9:16, 16:9 or 1:1
  alt: string;
}

/** One clip of the list people swipe through on a phone. */
export interface FeedSlide {
  key: string;
  media: ClipMedia;
  status?: ReactNode; // instead of the clip while it is being made, or when it failed
  maker: { name: string; mark: "timegennie" | string; picture?: string | null }; // mark: "timegennie", a letter, or "" for somebody who shows no name
  title: string; // what it is: the effect's name, "Video", "Image"
  words?: string | null; // the words that made it: the caption
  input?: string | null; // the picture that went in (a photo effect, an animated photo), small beside the words
  note?: string | null; // one quiet line under them: the model
  cta?: { label: string; onClick?: () => void; href?: string } | null; // the one bright thing to do next
  save?: string | null; // the file itself, for one's own finished creation
  like?: { label: string; on: boolean; onToggle: () => void } | null; // a heart to give, on Explore: its total, or "Like"
}

/** The list a phone swipes through, and where it is. Without it a phone keeps the clip with the panel under it. */
export interface ClipFeed {
  slides: FeedSlide[];
  at: number;
  onAt: (i: number) => void;
}

const PHONE = "(max-width: 767px)";
/** A phone-sized window. False on the server, so a page's first paint is the wide one; the views that ask open after it. */
function useIsPhone(): boolean {
  return useSyncExternalStore(
    (changed) => {
      const m = window.matchMedia(PHONE);
      m.addEventListener("change", changed);
      return () => m.removeEventListener("change", changed);
    },
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
}

// The box around the clip hugs it (Marcin, 13.11.2026): it takes the shape the picture or clip really has, read when it
// loads, not the format it was ordered in (a picture made at 4:7 for a 1:1 order showed black bars). Until then the
// ordered format holds the place. Tall ones are sized by height, wide and square ones by width.
const RATIO: Record<string, number> = { "9:16": 9 / 16, "16:9": 16 / 9, "1:1": 1 };
const TALL = "h-[min(62vh,560px)] max-w-full md:h-[min(calc(100vh-4rem),920px)]";
const WIDE = "w-full max-w-[min(100%,calc(62vh*var(--r)))] md:max-w-[min(100%,calc((100vh-4rem)*var(--r)))]";

export function ClipStage({ media, status, panel, onClose, feed }: { media: ClipMedia; status?: ReactNode; panel: ReactNode; onClose?: () => void; feed?: ClipFeed }) {
  const phone = useIsPhone();
  const [real, setReal] = useState<{ src: string; r: number } | null>(null);
  if (phone && feed && feed.slides.length > 0 && onClose) return <PhoneFeed feed={feed} panel={panel} onClose={onClose} />;
  const backdrop = media.poster ?? (media.kind === "image" ? media.src : null);
  const r = real && real.src === media.src ? real.r : (RATIO[media.aspect] ?? RATIO["9:16"]);
  const fit = { aspectRatio: String(r), ["--r" as string]: String(r) } as CSSProperties;
  const box = `${r < 1 ? TALL : WIDE} rounded-2xl bg-black object-cover shadow-[0_24px_80px_rgba(0,0,0,0.55)]`;
  // Only a new shape is a change: the same one again must not draw the screen again (the ref runs on every draw).
  const measure = (w: number, h: number) => {
    const src = media.src;
    if (!src || w <= 0 || h <= 0) return;
    const r = w / h;
    setReal((prev) => (prev && prev.src === src && Math.abs(prev.r - r) < 0.001 ? prev : { src, r }));
  };
  return (
    <div className="relative isolate flex min-h-full flex-col md:h-full md:flex-row">
      {/* The clip's own colours behind it: its picture, blurred and darkened. The one bold thing on this screen. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-bg">
        {backdrop && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={backdrop} alt="" className="h-full w-full scale-125 object-cover opacity-60 blur-[64px] saturate-[1.4] clip-backdrop" />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,14,20,0.35),rgba(11,14,20,0.7)_70%,rgba(11,14,20,0.95))] md:bg-[linear-gradient(90deg,rgba(11,14,20,0.25),rgba(11,14,20,0.55)_60%,rgba(11,14,20,0.9))]" />
      </div>

      <div className="relative flex shrink-0 items-center justify-center px-3 pb-3 pt-14 md:min-w-0 md:flex-1 md:p-8">
        {media.src ? (
          media.kind === "video" ? (
            <video
              key={media.src}
              src={media.src}
              poster={media.poster ?? undefined}
              controls
              autoPlay
              muted
              loop
              playsInline
              aria-label={media.alt}
              onLoadedMetadata={(e) => measure(e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
              className={box}
              style={fit}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={media.src}
              src={media.src}
              alt={media.alt}
              onLoad={(e) => measure(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
              ref={(el) => {
                if (el?.complete && el.naturalWidth) measure(el.naturalWidth, el.naturalHeight); // already in the cache
              }}
              className={box}
              style={fit}
            />
          )
        ) : (
          <div className={`${box} flex items-center justify-center p-8 text-center`} style={fit}>{status}</div>
        )}
        {onClose && (
          <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-lg text-white backdrop-blur md:hidden">
            ✕
          </button>
        )}
      </div>

      <aside className="relative flex min-w-0 flex-col gap-6 px-5 pb-8 pt-2 md:my-5 md:mr-5 md:w-[380px] md:shrink-0 md:overflow-y-auto md:rounded-3xl md:border md:border-white/10 md:bg-panel/70 md:p-6 md:backdrop-blur-xl">
        {panel}
      </aside>
    </div>
  );
}

// ─── The phone's view ───

// Sound is one choice for the visit, not for a clip: turned on once, the next clips play with it.
let soundChoice = false;
const HINT_KEY = "gt-feed-swiped";

// The clip on the screen and its two neighbours play in three players that stay for the whole visit and are handed
// from clip to clip as the list moves. A phone gives the right to play sound to a player that a tap has started, not
// to the page: with a new player for every clip the sound would stop at every swipe.
const PLAYERS = 3;
const playerOf = (i: number) => ((i % PLAYERS) + PLAYERS) % PLAYERS;
/** The clip a player holds while clip `seen` is on the screen: `seen` itself, the one before it or the one after. */
const clipOf = (player: number, seen: number) => [seen - 1, seen, seen + 1].find((i) => playerOf(i) === player)!;

const ICON = {
  close: "M6 6l12 12M18 6 6 18",
  share: "M12 15V4m0 0L8 8m4-4 4 4M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  save: "M12 4v11m0 0-4-4m4 4 4-4M5 19h14",
  details: "M5 12h.01M12 12h.01M19 12h.01",
  soundOff: "M4 9v6h4l5 4V5L8 9H4Zm13 1 4 4m0-4-4 4",
  soundOn: "M4 9v6h4l5 4V5L8 9H4Zm12.5-.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12",
  up: "M12 19V6m0 0-5 5m5-5 5 5",
};
function Glyph({ d, size = 22, width = 1.9 }: { d: string; size?: number; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A heart: an outline until it is given, then filled in the one warm colour on the screen. */
export function HeartIcon({ on, size = 22 }: { on: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={on ? "heart-on text-heart" : ""}>
      <path
        d="M12 20.4s-7.4-4.5-9.2-9.3C1.6 7.8 3.5 4.6 6.8 4.6c2 0 3.6 1 5.2 3 1.6-2 3.2-3 5.2-3 3.3 0 5.2 3.2 4 6.5-1.8 4.8-9.2 9.3-9.2 9.3Z"
        fill={on ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const railItem = "flex flex-col items-center gap-1 text-[11px] font-medium text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]";
const railDisc = "flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.16] backdrop-blur-md transition active:scale-95";

function PhoneFeed({ feed, panel, onClose }: { feed: ClipFeed; panel: ReactNode; onClose: () => void }) {
  const { slides, onAt } = feed;
  const n = slides.length;
  const at = Math.min(Math.max(feed.at, 0), n - 1);
  const scroller = useRef<HTMLDivElement>(null);
  const players = useRef<(HTMLVideoElement | null)[]>([]);
  const bar = useRef<HTMLSpanElement>(null);
  const sheetBox = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null); // the button that opened the sheet: the focus goes back to it
  const pull = useRef<{ from: number; by: number } | null>(null); // a finger pulling the sheet down
  const height = useRef(0); // the height the list was last placed for
  const blessed = useRef(false);
  // The slide that fills most of the screen: it plays and carries the buttons. `at` follows it once the swipe has landed.
  const [seen, setSeen] = useState(at);
  const [sound, setSound] = useState(soundChoice);
  const [paused, setPaused] = useState(false);
  const [sheet, setSheet] = useState<null | "details" | "share">(null);
  const [sheetIn, setSheetIn] = useState(false); // its content stays while it slides away
  const [hint, setHint] = useState(false);
  // A window shaped like a phone held upright. Only there a vertical clip fills the screen (a little is cut off its
  // sides); in a narrow window of any other shape that would cut most of it away, so it is shown whole.
  const [upright, setUpright] = useState(true);
  const atNow = useRef(at);
  atNow.current = at;
  const seenNow = useRef(seen);
  seenNow.current = seen;
  const report = useRef(onAt);
  report.current = onAt;
  const sheetWas = useRef<"details" | "share">("details"); // what the sheet says it is, also while it slides away
  if (sheet) sheetWas.current = sheet;
  const keys = slides.map((s) => s.key).join("\n");
  const sources = slides.map((s) => (s.media.kind === "video" ? (s.media.src ?? "") : "")).join("\n");
  const playableAt = (i: number) => slides[i]?.media.kind === "video" && !!slides[i].media.src;

  // The list sits where `at` says: at once when the view opens or the list itself changed, gliding when something
  // else moved it (the arrow keys). A swipe needs nothing: the list is already there.
  const placed = useRef<string | null>(null);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !el.clientHeight) return;
    const same = placed.current === keys;
    placed.current = keys;
    // The page has only caught up with the finger: the list is on this clip already, or on its way there under a
    // finger that has stopped halfway. Moving it now would pull it from under that finger.
    if (same && Math.round(el.scrollTop / el.clientHeight) === at) return;
    const top = at * el.clientHeight;
    if (Math.abs(el.scrollTop - top) > 1) {
      const glide = same && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ top, behavior: glide ? "smooth" : "auto" });
      if (!glide) setSeen(at);
    }
  }, [at, keys]);

  // The view is rendered inside a <dialog> that opens a moment later: until then it has no height and can't be put
  // anywhere. So the list is placed when it first gets a height, and kept on its slide when the height changes
  // (a turned phone, a browser bar that comes or goes).
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let opened = false;
    const ro = new ResizeObserver(() => {
      if (!el.clientHeight) return;
      height.current = el.clientHeight;
      const shape = el.clientWidth / el.clientHeight;
      setUpright(shape >= 0.4 && shape <= 0.667);
      const top = (opened ? seenNow.current : atNow.current) * el.clientHeight;
      if (Math.abs(el.scrollTop - top) > 1) el.scrollTo({ top, behavior: "auto" });
      if (!opened) setSeen(atNow.current);
      opened = true;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Following the finger: which slide is in view (at once, so its clip starts as it arrives), and where the list
  // came to rest (told to the page, which keeps the address).
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let rest: ReturnType<typeof setTimeout> | undefined;
    const where = () => (el.clientHeight ? Math.min(n - 1, Math.max(0, Math.round(el.scrollTop / el.clientHeight))) : atNow.current);
    const onScroll = () => {
      // A turned phone: until the list is put back for its new height, its position says nothing about the clip.
      if (el.clientHeight !== height.current) return;
      setSeen(where());
      clearTimeout(rest);
      rest = setTimeout(() => {
        const i = where();
        if (i === atNow.current) return;
        report.current(i);
        // The first swipe: the hint has done its job, for good.
        try {
          localStorage.setItem(HINT_KEY, "1");
        } catch {}
        setHint(false);
      }, 140);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      clearTimeout(rest);
    };
  }, [n]);

  // A narrow window on a computer has no finger. A mouse wheel or a touchpad: one push, one clip (left to itself the
  // list creeps a little and springs back). The keys: ↓ and Page Down for the next one, ↑ and Page Up for the one before.
  const go = (i: number) => {
    const el = scroller.current;
    const to = Math.min(n - 1, Math.max(0, i));
    if (!el || to === seenNow.current) return;
    el.scrollTo({ top: to * el.clientHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const goNow = useRef(go);
  goNow.current = go;
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let last = 0;
    let stepped = false;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // a pinch, or a push sideways
      e.preventDefault();
      if (e.timeStamp - last > 180) stepped = false; // a pause in the stream: a new push
      last = e.timeStamp;
      if (stepped || Math.abs(e.deltaY) < 4) return;
      stepped = true;
      goNow.current(seenNow.current + (e.deltaY > 0 ? 1 : -1));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  useEffect(() => {
    if (sheet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const by = e.key === "ArrowDown" || e.key === "PageDown" ? 1 : e.key === "ArrowUp" || e.key === "PageUp" ? -1 : 0;
      if (!by || (e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      goNow.current(seenNow.current + by);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  // "Swipe up for the next one", until somebody has.
  useEffect(() => {
    if (n < 2) return;
    try {
      if (!localStorage.getItem(HINT_KEY)) setHint(true);
    } catch {}
    const t = setTimeout(() => setHint(false), 6000);
    return () => clearTimeout(t);
  }, [n]);

  // A new clip in view: it plays, and the sheet of the one before closes.
  useEffect(() => {
    setPaused(false);
    setSheet(null);
    if (bar.current) bar.current.style.transform = "scaleX(0)";
    // The focus was on a button of the slide that has just left, which can't be reached any more (or nowhere at
    // all): it goes to the slide that came, so the keys carry on from there and a screen reader says which clip it is.
    const el = scroller.current;
    const a = document.activeElement;
    const slide = el?.querySelector<HTMLElement>(`section[data-slide="${seen}"]`);
    if (slide && (!a || a === document.body || a instanceof HTMLDialogElement || (el!.contains(a) && !slide.contains(a)))) slide.focus({ preventScroll: true });
  }, [seen]);

  // Only the clip in view plays. Its neighbours wait at their first frame, loaded, so a swipe starts them at once.
  useEffect(() => {
    players.current.forEach((v, k) => {
      if (!v) return;
      const i = clipOf(k, seen);
      if (!playableAt(i)) {
        v.pause();
        if (v.networkState !== v.NETWORK_EMPTY) v.load(); // nothing to show here now: let go of the clip it held
        return;
      }
      if (i !== seen) {
        v.pause();
        if (v.currentTime) v.currentTime = 0;
        return;
      }
      v.muted = !sound;
      if (paused) return v.pause();
      v.play()?.catch((e: unknown) => {
        // Anything but a refusal is an interruption (a swipe, a pause, the next clip): nothing to do about it.
        if ((e as { name?: string } | null)?.name !== "NotAllowedError" || seenNow.current !== i) return;
        if (v.muted) return setPaused(true); // a phone saving its battery starts nothing by itself: the clip waits for a tap
        // A browser refuses sound that no tap asked for: the clip plays on without it, and the button says so.
        v.muted = true;
        soundChoice = false;
        setSound(false);
        v.play()?.catch(() => {});
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- playableAt reads `slides`, which `sources` stands for
  }, [seen, paused, sound, sources]);

  // What a tap does happens inside the tap itself, not after it: a phone lets a clip start, or its sound, only then.
  // And the first such tap gives that right to all three players at once, so the clips they hold next start by
  // themselves too.
  const bless = () => {
    if (blessed.current) return; // once is for good, and every time would load the neighbours' clips in full
    blessed.current = true;
    players.current.forEach((v, k) => {
      if (!v || clipOf(k, seen) === seen) return;
      v.play()?.catch(() => {});
      v.pause();
    });
  };
  const togglePause = () => {
    const v = players.current[playerOf(seen)];
    if (paused) {
      v?.play()?.catch(() => {});
      bless();
    } else v?.pause();
    setPaused(!paused);
  };
  const toggleSound = () => {
    const on = !sound;
    soundChoice = on;
    const v = players.current[playerOf(seen)];
    if (v) {
      v.muted = !on;
      if (!paused) v.play()?.catch(() => {});
    }
    if (on) bless();
    setSound(on);
  };

  // The sheet: its content comes with it and leaves after it.
  useEffect(() => {
    if (sheet) return setSheetIn(true);
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
    const t = setTimeout(() => {
      setSheetIn(false);
      if (sheetBox.current) sheetBox.current.style.transform = ""; // where a finger left it
    }, 320);
    return () => clearTimeout(t);
  }, [sheet]);
  useEffect(() => {
    if (!sheet) return;
    // Esc closes the sheet first; the next one closes the view. So does a phone's Back, which asks the <dialog>
    // around this view to close.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      setSheet(null);
    };
    const onCancel = (e: Event) => {
      e.preventDefault();
      setSheet(null);
    };
    const dialog = sheetBox.current?.closest("dialog");
    window.addEventListener("keydown", onKey, true);
    dialog?.addEventListener("cancel", onCancel);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      dialog?.removeEventListener("cancel", onCancel);
    };
  }, [sheet]);
  // The sheet takes the focus, for the keys and for screen readers, and starts at its top.
  useEffect(() => {
    const box = sheetBox.current;
    if (!sheet || !sheetIn || !box) return;
    box.style.transform = "";
    box.focus({ preventScroll: true });
    box.scrollTop = 0;
  }, [sheet, sheetIn]);

  const openSheet = (which: "details" | "share") => {
    if (seen !== atNow.current) report.current(seen); // the sheet is about the clip on the screen
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSheet(which);
  };
  // The sheet's top edge can be pulled down to put it away, as a phone's own sheets can.
  const grab = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    pull.current = { from: e.clientY, by: 0 };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };
  const drag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const box = sheetBox.current;
    if (!pull.current || !box) return;
    pull.current.by = Math.max(0, e.clientY - pull.current.from);
    box.style.transition = "none";
    box.style.transform = `translateY(${pull.current.by}px)`;
  };
  const drop = () => {
    const box = sheetBox.current;
    const by = pull.current?.by ?? 0;
    pull.current = null;
    if (!box) return;
    box.style.transition = "";
    if (by > 90) setSheet(null); // it goes on down from where the finger left it
    else box.style.transform = "";
  };

  const cur = slides[seen] ?? slides[at];
  const playable = playableAt(seen);

  return (
    <div className="relative isolate h-[100dvh] w-full overflow-hidden bg-black text-white" data-feed={seen}>
      {/* While the sheet is up, it is all there is: the list and the bar behind it can't be reached. */}
      <div
        ref={scroller}
        role={n > 1 ? "region" : undefined}
        aria-label={n > 1 ? `${n} clips: swipe up or down` : undefined}
        inert={!!sheet}
        className="relative h-full snap-y snap-mandatory overflow-y-scroll overscroll-y-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, i) => {
          const near = Math.abs(i - seen) <= 1;
          const m = s.media;
          const backdrop = m.poster ?? (m.kind === "image" ? m.src : null);
          const fill = upright && m.kind === "video" && m.aspect === "9:16";
          return (
            // Only the clip on the screen can be reached: its neighbours are there to be swiped to, not tabbed into.
            // The slide has no layer of its own, so its buttons and words lie over the players and its backdrop under them.
            <section
              key={s.key}
              data-slide={i}
              aria-label={n > 1 ? `${i + 1} of ${n}: ${s.title}` : s.title}
              inert={i !== seen}
              tabIndex={-1}
              style={{ outline: "none" }}
              className="relative h-full w-full snap-start snap-always overflow-hidden"
            >
              {Math.abs(i - seen) <= 3 && backdrop && (
                // The clip's own colours behind a clip shown whole; the picture a filling clip starts from, until it plays.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={backdrop} alt="" aria-hidden="true" className={`absolute inset-0 h-full w-full object-cover ${fill ? "" : "scale-125 opacity-60 blur-[48px] saturate-[1.4]"}`} />
              )}
              {!fill && <span aria-hidden="true" className="absolute inset-0 bg-black/35" />}
              {m.src ? (
                m.kind === "image" &&
                near && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.src} alt={m.alt} className="absolute inset-0 h-full w-full object-contain" />
                )
              ) : (
                <div data-feed-status className="absolute inset-0 flex items-center justify-center p-10 text-center">
                  {s.status}
                </div>
              )}
              {playableAt(i) && i === seen && (
                // The whole clip is the pause button, as on any phone's feed.
                <button data-feed-tap onClick={togglePause} aria-label={paused ? "Play" : "Pause"} className="absolute inset-0 z-[1] flex items-center justify-center">
                  {paused && (
                    <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-black/45 backdrop-blur-sm" aria-hidden="true">
                      <svg width="30" height="30" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" fill="currentColor" />
                      </svg>
                    </span>
                  )}
                </button>
              )}

              {near && (
                <div data-feed-caption className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pb-[max(1.125rem,env(safe-area-inset-bottom))] pt-28">
                  <div className="flex items-end gap-3">
                    <div className="pointer-events-auto min-w-0 flex-1 [text-shadow:0_1px_3px_rgba(0,0,0,0.65)]">
                      <p className="flex items-center gap-2 text-[13px] font-medium text-white/90">
                        {s.maker.mark === "timegennie" ? (
                          <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#1c1c1c]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/icon-192.png" alt="" className="h-4 w-4 rounded-[22%]" />
                          </span>
                        ) : (
                          <PersonMark letter={s.maker.mark} picture={s.maker.picture} small />
                        )}
                        <span data-feed-maker className="truncate">
                          {s.maker.name}
                        </span>
                      </p>
                      <h2 className="mt-2 text-[19px] font-semibold leading-tight tracking-[-0.01em]">{s.title}</h2>
                      {s.words && (
                        <button data-feed-words onClick={() => openSheet("details")} aria-haspopup="dialog" className={`text-left text-[15px] leading-snug text-white/95 ${s.input ? "mt-2 flex items-center gap-2.5" : "mt-1 line-clamp-2"}`}>
                          {s.input && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={s.input} alt="" className="h-11 w-11 shrink-0 rounded-lg border border-white/35 bg-white object-cover" />
                          )}
                          {s.input ? <span className="line-clamp-2">{s.words}</span> : s.words}
                        </button>
                      )}
                      {s.note && (
                        <p data-feed-note className="mt-1.5 text-xs text-white/70">
                          {s.note}
                        </p>
                      )}
                    </div>
                    <div data-feed-rail className="pointer-events-auto flex shrink-0 flex-col items-center gap-4 pb-0.5">
                      {s.like && (
                        <button data-feed-like onClick={s.like.onToggle} aria-pressed={s.like.on} aria-label={s.like.on ? "Liked. Take the like back" : "Like"} className={railItem}>
                          <span className={railDisc}>
                            <HeartIcon on={s.like.on} />
                          </span>
                          <span className="tabular-nums">{s.like.label}</span>
                        </button>
                      )}
                      {m.src && (
                        <button onClick={() => openSheet("share")} aria-haspopup="dialog" className={railItem}>
                          <span className={railDisc}>
                            <Glyph d={ICON.share} />
                          </span>
                          Share
                        </button>
                      )}
                      {s.save && (
                        <a href={s.save} download className={railItem}>
                          <span className={railDisc}>
                            <Glyph d={ICON.save} />
                          </span>
                          Save
                        </a>
                      )}
                      <button onClick={() => openSheet("details")} aria-haspopup="dialog" className={railItem}>
                        <span className={railDisc}>
                          <Glyph d={ICON.details} width={3} />
                        </span>
                        Details
                      </button>
                    </div>
                  </div>
                  {s.cta &&
                    (s.cta.href ? (
                      /^https?:/.test(s.cta.href) ? (
                        <a data-feed-cta href={s.cta.href} rel="nofollow" className="btn-primary pointer-events-auto mt-4 block px-4 py-3 text-center text-[15px]">
                          {s.cta.label}
                        </a>
                      ) : (
                        <Link data-feed-cta href={s.cta.href} className="btn-primary pointer-events-auto mt-4 block px-4 py-3 text-center text-[15px]">
                          {s.cta.label}
                        </Link>
                      )
                    ) : (
                      <button data-feed-cta onClick={s.cta.onClick} className="btn-primary pointer-events-auto mt-4 block w-full px-4 py-3 text-[15px]">
                        {s.cta.label}
                      </button>
                    ))}
                </div>
              )}
            </section>
          );
        })}

        {/* The three players, each laid over the slide whose clip it holds. They move with the list and take no taps:
            the slide under them does. */}
        {Array.from({ length: PLAYERS }, (_, k) => {
          const i = clipOf(k, seen);
          const m = playableAt(i) ? slides[i].media : null;
          return (
            <video
              key={k}
              ref={(v) => {
                players.current[k] = v;
              }}
              data-feed-player={m ? i : undefined}
              src={m?.src ?? undefined}
              poster={m?.poster ?? undefined}
              muted={!sound || i !== seen}
              loop
              playsInline
              preload={i === seen ? "auto" : "metadata"}
              aria-label={m && i === seen ? m.alt : undefined}
              aria-hidden={m && i === seen ? undefined : true}
              onTimeUpdate={
                i === seen
                  ? (e) => {
                      const v = e.currentTarget;
                      if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
                    }
                  : undefined
              }
              style={{ top: m ? `${i * 100}%` : 0 }}
              // A vertical clip fills the screen, as on any phone's feed. Anything else is shown whole.
              className={`pointer-events-none absolute inset-x-0 h-full w-full ${m ? "" : "hidden"} ${upright && m?.aspect === "9:16" ? "object-cover" : "object-contain"}`}
            />
          );
        })}
      </div>

      {/* Over every clip: the way out, where in the list this is, and the sound. */}
      <div inert={!!sheet} className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/55 to-transparent px-3 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <button onClick={onClose} aria-label="Close" className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/35 backdrop-blur-md">
          <Glyph d={ICON.close} />
        </button>
        {n > 1 && (
          <p className="text-[13px] font-medium tabular-nums text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]" data-feed-count>
            {seen + 1} <span className="text-white/55">of</span> {n}
          </p>
        )}
        {playable ? (
          <button onClick={toggleSound} aria-label={sound ? "Turn the sound off" : "Turn the sound on"} aria-pressed={sound} className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/35 backdrop-blur-md">
            <Glyph d={sound ? ICON.soundOn : ICON.soundOff} />
          </button>
        ) : (
          <span className="h-11 w-11" />
        )}
      </div>

      {hint && !paused && seen === at && (
        <p aria-hidden="true" className="feed-hint pointer-events-none absolute inset-x-0 top-[42%] z-10 flex flex-col items-center gap-1.5 text-sm font-medium [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
          <Glyph d={ICON.up} size={26} />
          Swipe up for the next one
        </p>
      )}

      {/* How far into the clip: a hairline on the bottom edge. */}
      {playable && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[3px] bg-white/15">
          <span ref={bar} className="block h-full origin-left scale-x-0 bg-white/85" />
        </span>
      )}

      {/* The panel of the wide view, as a sheet: everything about this clip, one tap away instead of below a long scroll. */}
      <div className={`absolute inset-0 z-20 ${sheet ? "" : "pointer-events-none"}`} inert={!sheet}>
        <button onClick={() => setSheet(null)} aria-label="Close the details" tabIndex={-1} className={`absolute inset-0 bg-black/55 transition-opacity duration-300 motion-reduce:transition-none ${sheet ? "opacity-100" : "opacity-0"}`} />
        <div
          ref={sheetBox}
          role="dialog"
          aria-modal="true"
          aria-label={`${cur.title}: ${sheetWas.current === "share" ? "share" : "details"}`}
          tabIndex={-1}
          data-feed-sheet={sheet ?? ""}
          // The focus is put here for the keys and for screen readers; a ring around the whole sheet says nothing.
          style={{ outline: "none" }}
          className={`absolute inset-x-0 bottom-0 max-h-[84dvh] overflow-y-auto overscroll-contain rounded-t-[28px] border-t border-white/10 bg-panel text-ink shadow-[0_-24px_80px_rgba(0,0,0,0.6)] transition-transform duration-300 ease-out motion-reduce:transition-none ${sheet ? "translate-y-0" : "translate-y-full"}`}
        >
          <div onPointerDown={grab} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop} className="sticky top-0 z-10 flex touch-none items-center justify-between bg-panel px-5 pb-2 pt-3">
            <span aria-hidden="true" className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/20" />
            <p className="pt-2 text-[13px] font-medium text-muted">{sheetWas.current === "share" ? "Share" : "Details"}</p>
            <button onClick={() => setSheet(null)} aria-label="Close the details" className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-ink">
              <Glyph d={ICON.close} size={18} />
            </button>
          </div>
          {/* The wide view's Previous and Next are the swipe here. Opened by Share, the sheet is the panel's sharing
              part alone (with the download beside it, for one's own): a short sheet, as a phone's own share sheet is. */}
          <div
            className={`flex flex-col gap-6 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 [&_nav[aria-label='Other_examples']]:hidden ${
              sheetWas.current === "share" ? "[&>*:not(section[aria-label='Share']):not(:has(section[aria-label='Share']))]:hidden" : ""
            }`}
          >
            {sheetIn && panel}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A person's picture over their letter: never empty while it loads, and a picture that fails leaves the letter. */
function PersonMark({ letter, picture, small = false }: { letter: string; picture?: string | null; small?: boolean }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [picture]);
  return (
    <span aria-hidden="true" className={`relative flex ${small ? "h-7 w-7 text-xs" : "h-10 w-10 text-sm"} shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white/[0.08] font-semibold`}>
      {letter || (
        // Somebody who shows no name: a figure, not a letter that would pass for one.
        <svg width={small ? 15 : 20} height={small ? 15 : 20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="text-white/70">
          <circle cx="10" cy="7" r="3.25" />
          <path d="M3.75 17c.9-3.4 3.3-5 6.25-5s5.35 1.6 6.25 5" />
        </svg>
      )}
      {picture && !broken && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={picture} alt="" onError={() => setBroken(true)} className="absolute inset-0 h-full w-full object-cover" />
      )}
    </span>
  );
}

/** Who made it and what it is. TimeGennie's own examples carry the TimeGennie mark; a person's creation, their picture or letter. */
export function ClipHeader({
  maker,
  title,
  facts,
  onClose,
}: {
  maker: { name: string; mark: "timegennie" | string; picture?: string | null };
  title: string;
  facts?: string;
  onClose?: () => void;
}) {
  return (
    <header className="flex items-start gap-3">
      {maker.mark === "timegennie" ? (
        // The TimeGennie icon (public/icon-192.png, from Marcin's Figma, 13.11.2026),
        // filling a circle like the other avatars.
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon-192.png" alt="" className="h-full w-full object-cover" />
        </span>
      ) : (
        <PersonMark letter={maker.mark} picture={maker.picture} />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[13px] text-muted">{maker.name}</p>
        <h2 className="text-xl font-semibold leading-snug tracking-[-0.01em]">{title}</h2>
        {facts && <p className="mt-0.5 text-[13px] text-faint">{facts}</p>}
      </div>
      {onClose && (
        <button onClick={onClose} aria-label="Close" className="btn-ghost hidden h-9 w-9 shrink-0 items-center justify-center p-0 text-muted md:flex">
          ✕
        </button>
      )}
    </header>
  );
}

/** The words that made it, with a copy button. */
export function ClipWords({ label, text, more }: { label: string; text: string; more?: { label: string; text: string } }) {
  return (
    <section aria-label={label} className="rounded-2xl border border-white/10 bg-black/25 p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[13px] font-medium text-muted">{label}</h3>
        <CopyButton text={text} />
      </div>
      <p className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap text-[15px] leading-relaxed">{text}</p>
      {more && (
        <details className="group mt-3 border-t border-white/10 pt-3 text-sm">
          <summary className="flex cursor-pointer select-none items-center justify-between gap-3 text-muted hover:text-ink">
            {more.label}
            <span className="text-xs group-open:hidden">Show</span>
          </summary>
          <div className="mt-2 flex justify-end">
            <CopyButton text={more.text} />
          </div>
          <p className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl bg-black/30 p-3 font-mono text-xs leading-relaxed text-muted">{more.text}</p>
        </details>
      )}
    </section>
  );
}

export function CopyButton({ text, label = "Copy", done = "Copied" }: { text: string; label?: string; done?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard?.writeText(text).then(() => {
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        })
      }
      className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-medium text-muted transition hover:border-accent/60 hover:text-ink"
    >
      {ok ? done : label}
    </button>
  );
}

/** Which model made it (Patryk 10.11: "info, jaki to był model"): "Fast (LTX-2.5)", "Seedance 2.5". */
export function ClipModel({ name }: { name: string }) {
  return (
    <p className="text-sm text-muted">
      Model: <span className="font-medium text-ink">{name}</span>
    </p>
  );
}

/** The effect a clip was made with, and the way to the effect's page. */
export function ClipEffect({ id, name, blurb }: { id: string; name: string; blurb?: string }) {
  return (
    <p className="text-sm text-muted">
      Made with the{" "}
      <Link href={`/effects/${id}`} className="font-medium text-ink underline decoration-white/30 underline-offset-4 hover:decoration-accent">
        {name}
      </Link>{" "}
      effect{blurb ? `. ${blurb}.` : "."}
    </p>
  );
}
