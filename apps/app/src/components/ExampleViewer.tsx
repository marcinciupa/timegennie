"use client";

import { useEffect, useRef } from "react";
import { MODES } from "@/lib/modes";
import { ClipHeader, ClipModel, ClipStage, ClipWords } from "./ClipView";
import { CREATE_EXAMPLES, type CreateExample } from "./createExamples";
import { ShareBlock } from "./ShareBlock";
import { usePublicPricing } from "./usePublicPricing";
import { useArrowKeys } from "./useArrowKeys";

// The create page's examples, opened (Patryk 10.11: "zrób ten podgląd taki jak gdzie indziej (…) mogę dalej zrobić
// strzałką"): the same view as an effect's examples. The example big on its own colours, and beside it TimeGennie, what the
// mode makes, what went in, the words, one button to make one like it, sharing, and Previous / Next (also ← and →).
// Each has its own address, /create?example=<n>, kept by the page.

const useLabel = (ex: CreateExample) =>
  ex.words ? "Use these words" : ex.mode === "ingredients" ? "Try it with your photos" : ex.mode === "frames" ? "Try it with your pictures" : "Try it with your photo";

export function ExampleViewer({ at, onAt, onClose, onUse }: { at: number | null; onAt: (i: number) => void; onClose: () => void; onUse: (ex: CreateExample) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const free = usePublicPricing().freeImagesPerDay;
  const n = CREATE_EXAMPLES.length;
  const ex = at === null ? null : CREATE_EXAMPLES[at];
  const step = (by: number) => at !== null && onAt((at + by + n) % n);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (ex && !d.open) d.showModal();
    if (!ex && d.open) d.close();
  }, [ex]);
  // ← and → wherever the focus is: the video takes it when the view opens or is clicked.
  useArrowKeys(at !== null, step);

  const title = ex ? (MODES.find((m) => m.id === ex.mode)?.title ?? "Example") : "";
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={ex ? `${title}, example ${at! + 1} of ${n}` : "Example"}
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-bg p-0 text-ink backdrop:bg-black/85 md:overflow-hidden"
    >
      {ex && (
        <ClipStage
          onClose={onClose}
          // A phone swipes through the ten, one mode after another.
          feed={{
            at: at!,
            onAt,
            slides: CREATE_EXAMPLES.map((e, i) => {
              const what = MODES.find((m) => m.id === e.mode)?.title ?? "Example";
              return {
                key: String(i),
                media: { src: e.src, poster: e.poster ?? null, kind: e.kind, aspect: "9:16", alt: e.words ?? what },
                maker: { name: "TimeGennie", mark: "timegennie" },
                title: what,
                words: e.words ?? e.inputNote ?? e.blurb.replace("10 a day", `${free} a day`),
                input: e.input ?? null,
                note: e.model,
                cta: { label: useLabel(e), onClick: () => onUse(e) },
              };
            }),
          }}
          media={{ src: ex.src, poster: ex.poster ?? null, kind: ex.kind, aspect: "9:16", alt: ex.words ?? title }}
          panel={
            <>
              <ClipHeader maker={{ name: "TimeGennie", mark: "timegennie" }} title={title} facts={`Example ${at! + 1} of ${n}`} onClose={onClose} />
              <div className="-mt-2 space-y-1">
                <p className="text-sm text-muted">{ex.blurb.replace("10 a day", `${free} a day`)}</p>
                <ClipModel name={ex.model} />
              </div>
              {ex.input && (
                <section aria-label="What went in" className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/25 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ex.input} alt="What went in" className="h-16 w-16 shrink-0 rounded-xl bg-white object-cover" />
                  <p className="text-sm text-muted">{ex.inputNote}</p>
                </section>
              )}
              {ex.words && <ClipWords label="The words" text={ex.words} />}
              <button onClick={() => onUse(ex)} className="btn-primary px-4 py-3 text-[15px]">
                {useLabel(ex)}
              </button>
              <section aria-label="Share" className="space-y-3">
                <h3 className="text-[13px] font-medium text-muted">Share this example</h3>
                <ShareBlock
                  // One per example: "Link copied" belongs to the example whose link was copied.
                  key={at}
                  source={{ kind: "public", url: `${typeof window === "undefined" ? "" : window.location.origin}/create?example=${at! + 1}`, what: ex.kind }}
                  title={`${title}: an example made with TimeGennie`}
                  quiet // one bright button per panel: the one above
                />
              </section>
              <nav aria-label="Other examples" className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-4 text-sm">
                <button onClick={() => step(-1)} className="btn-ghost px-3 py-1.5">
                  Previous
                </button>
                <span className="text-muted">
                  {at! + 1} of {n}
                </span>
                <button onClick={() => step(1)} className="btn-ghost px-3 py-1.5">
                  Next
                </button>
              </nav>
            </>
          }
        />
      )}
    </dialog>
  );
}
