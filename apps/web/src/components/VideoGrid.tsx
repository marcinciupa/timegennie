"use client";

import { useEffect, useRef, useState } from "react";
import { ClipHeader, ClipModel, ClipStage, ClipWords } from "./ClipView";
import { HoverClip } from "./HoverClip";
import { ShareBlock } from "./ShareBlock";
import { useArrowKeys } from "./useArrowKeys";

export interface GridItem {
  src: string;
  input?: string; // input photo shown in the corner
  label?: string;
  words?: string; // the words that made this clip
  make?: string; // the form in the app, filled in like this example
}

/** What the open view says about every example of this grid: the effect they show. */
export interface GridAbout {
  name: string; // "Tornado"
  blurb: string; // one line, no full stop
  model: string; // "Fast (LTX-2.5)"
  photo: boolean; // the examples start from a photo
  path: string; // this page, e.g. /effects/tornado: an open example's address is path?example=<n>
}

// An effect's examples (Patryk 11.11: on timegennie.app/effects/tornado a click should open "ta karta (…) z tym ekranem,
// który robiliśmy wczoraj": the effect on the left, the details and sharing on the right). Muted previews in a grid; a
// click opens the example in the same view as in the app (ClipView): the clip big on its own colours, and beside it
// TimeGennie, the effect, what went in, the words, one button to make one like it, sharing, and Previous / Next (← and →).
// Each example has its own address, ?example=<n>, so the link that is shared opens the same clip.
export function VideoGrid({ items, about, className = "" }: { items: GridItem[]; about: GridAbout; className?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [origin, setOrigin] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  const n = items.length;

  useEffect(() => {
    setOrigin(window.location.origin);
    const at = Number(new URL(window.location.href).searchParams.get("example"));
    if (Number.isInteger(at) && at >= 1 && at <= n) setOpen(at - 1);
  }, [n]);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (open === null) url.searchParams.delete("example");
    else url.searchParams.set("example", String(open + 1));
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  }, [open]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);
  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + n) % n));
  // ← and → wherever the focus is: the video takes it when the view opens or is clicked.
  useArrowKeys(open !== null, step);

  const it = open === null ? null : items[open];
  return (
    <>
      <div className={className}>
        {items.map((item, i) => (
          <div key={item.src} className="tile group aspect-[9/16]">
            <button onClick={() => setOpen(i)} aria-label={`Watch ${item.label ?? `example ${i + 1}`}`} className="absolute inset-0 block">
              <HoverClip base={item.src.replace(/\.mp4$/, "")} alt={item.label ?? "Example"} />
              {item.input && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.input} alt="Input photo" className="absolute bottom-2 left-2 h-14 w-14 rounded-lg border-2 border-white/80 object-cover shadow-lg" />
              )}
              {/* Only a look: the pointer goes through to the preview below, which starts on hover. */}
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
                <span className="rounded-md bg-white/90 px-3 py-1 text-sm font-semibold text-black">Watch</span>
              </span>
            </button>
            {item.make &&
              (item.words ? (
                <span className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/85 to-transparent p-2 pt-8 text-xs leading-snug text-white">
                  {item.words}
                  <a href={item.make} rel="nofollow" className="pointer-events-auto mt-2 block w-fit rounded-md bg-white px-2 py-1 font-semibold text-black transition-colors hover:bg-white/85">
                    Make this
                  </a>
                </span>
              ) : (
                <a href={item.make} rel="nofollow" className="absolute bottom-2 right-2 z-[2] rounded-md bg-white px-2 py-1 text-xs font-semibold text-black transition-colors hover:bg-white/85">
                  Make this
                </a>
              ))}
          </div>
        ))}
      </div>
      <dialog
        ref={ref}
        onClose={() => setOpen(null)}
        aria-label={it ? `${about.name}, example ${open! + 1} of ${n}` : about.name}
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-bg p-0 text-ink backdrop:bg-black/85 md:overflow-hidden"
      >
        {it && (
          <ClipStage
            onClose={() => setOpen(null)}
            // A phone swipes through the examples; each fills the screen with its words and the way into the app's form.
            feed={{
              at: open!,
              onAt: setOpen,
              slides: items.map((x, i) => ({
                key: x.src,
                media: { src: x.src, poster: x.src.replace(/\.mp4$/, ".jpg"), kind: "video" as const, aspect: "9:16", alt: x.label ?? `${about.name} example ${i + 1}` },
                maker: { name: "TimeGennie", mark: "timegennie" },
                title: about.name,
                words: x.input ? "The photo that went in. Everything else is the look." : x.words,
                input: x.input ?? null,
                note: about.model,
                cta: x.make ? { label: about.photo ? "Make one with your photo" : "Make this with your own words", href: x.make } : null,
              })),
            }}
            media={{ src: it.src, poster: it.src.replace(/\.mp4$/, ".jpg"), kind: "video", aspect: "9:16", alt: it.label ?? `${about.name} example ${open! + 1}` }}
            panel={
              <>
                <ClipHeader maker={{ name: "TimeGennie", mark: "timegennie" }} title={about.name} facts={`Example ${open! + 1} of ${n}`} onClose={() => setOpen(null)} />
                <div className="-mt-2 space-y-1">
                  <p className="text-sm text-muted">{about.blurb}.</p>
                  <ClipModel name={about.model} />
                </div>
                {it.input ? (
                  <section aria-label="The photo that went in" className="flex items-center gap-3 rounded-xl bg-black/25 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.input} alt="The photo that went in" className="h-16 w-16 rounded-sm object-cover" />
                    <p className="text-sm text-muted">The photo that went in. Everything else is the look.</p>
                  </section>
                ) : (
                  it.words && <ClipWords label="The words" text={it.words} />
                )}
                {it.make && (
                  <a href={it.make} rel="nofollow" className="btn-primary btn-lg text-center">
                    {about.photo ? "Make one with your photo" : "Make this with your own words"}
                  </a>
                )}
                <section aria-label="Share" className="space-y-3">
                  <h3 className="text-[13px] font-medium text-muted">Share this example</h3>
                  <ShareBlock
                    // One per example: "Link copied" belongs to the example whose link was copied.
                    key={open}
                    quiet // one bright button per panel: the one above
                    source={{ kind: "public", url: `${origin}${about.path}?example=${open! + 1}`, what: "video" }}
                    title={`${about.name}: a look by TimeGennie`}
                  />
                </section>
                <nav aria-label="Other examples" className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-4 text-sm">
                  <button onClick={() => step(-1)} className="btn-ghost">
                    Previous
                  </button>
                  <span className="text-muted">
                    {open! + 1} of {n}
                  </span>
                  <button onClick={() => step(1)} className="btn-ghost">
                    Next
                  </button>
                </nav>
              </>
            }
          />
        )}
      </dialog>
    </>
  );
}
